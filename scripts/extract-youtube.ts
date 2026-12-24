import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'data/raw/youtube');
const TX_DIR = path.join(OUT_DIR, 'transcripts');
const META_PATH = path.join(OUT_DIR, 'videos-meta.json');
const OUT_PATH = path.join(OUT_DIR, 'jlpt-extracted.json');

const MAZII_JLPT_PATH = path.join(ROOT, 'data/raw/mazii-jlpt.json');
const MAZII_GRAMMAR_PATH = path.join(ROOT, 'data/raw/mazii-grammar.json');
const HANZI_PATH = path.join(ROOT, 'data/raw/hanzi.json');

// Port isolation: 9223 is dedicated to YouTube extraction; NEVER touch 9222 (Coursera).
const CDP_PORT = 9223;

export interface YouTubeSourceRef {
  playlistId:
    | 'PLbBhikLbVlB0GaIO_rfgGtkTqSS70lS_k'
    | 'PLbBhikLbVlB3B1O2UU8Fn_cBIbBddxSa5'
    | 'PLbBhikLbVlB39YYHU_4J41fd4ZqtugdJn';
  playlistTitle: string;
  jlptLevel: 'N5' | 'N4';
  kind: 'vocab' | 'grammar';
  videoIndex: number;
  videoId: string;
  videoTitle: string;
  videoUrl: string;
  minnaLesson?: number;
  extractionMethod: 'transcript' | 'captions+normalized' | 'description' | 'video_frames';
}

interface PlaylistSliceSpec {
  playlistId: YouTubeSourceRef['playlistId'];
  jlptLevel: 'N5' | 'N4';
  kind: 'vocab' | 'grammar';
  rangeStart: number;
  rangeEnd: number;
}

const PLAYLIST_SLICES: PlaylistSliceSpec[] = [
  {
    playlistId: 'PLbBhikLbVlB0GaIO_rfgGtkTqSS70lS_k',
    jlptLevel: 'N5',
    kind: 'grammar',
    rangeStart: 1,
    rangeEnd: 25,
  },
  {
    playlistId: 'PLbBhikLbVlB3B1O2UU8Fn_cBIbBddxSa5',
    jlptLevel: 'N5',
    kind: 'vocab',
    rangeStart: 1,
    rangeEnd: 25,
  },
  {
    playlistId: 'PLbBhikLbVlB39YYHU_4J41fd4ZqtugdJn',
    jlptLevel: 'N4',
    kind: 'grammar',
    rangeStart: 1,
    rangeEnd: 25,
  },
  {
    playlistId: 'PLbBhikLbVlB3B1O2UU8Fn_cBIbBddxSa5',
    jlptLevel: 'N4',
    kind: 'vocab',
    rangeStart: 26,
    rangeEnd: 50,
  },
];

interface PlaylistVideoItem {
  videoIndex: number;
  videoId: string;
  listTitle: string;
}

interface WatchMeta {
  title: string;
  lengthSeconds: number;
  shortDescription: string;
  tracks: Array<{ lang: string; kind: string; name: string }>;
}

interface VideosMetaCache {
  fetchedAt: string;
  playlistCache: Record<string, { plTitle: string; videos: PlaylistVideoItem[] }>;
  watchMeta: Record<string, WatchMeta>;
}

interface TranscriptSegment {
  ts: string;
  sec: number;
  chapter?: string;
  text: string;
}

interface TranscriptCache {
  videoId: string;
  extractedAt: string;
  ok: boolean;
  chapters: string[];
  segments: TranscriptSegment[];
}

// ---------- Minimal Zero-Dependency CDP Client (Node 26 WebSocket + fetch) ----------

function findBrowserExecutable(): string {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('No Chrome/Edge executable found for isolated YouTube CDP extraction.');
}

class CdpSession {
  private ws: WebSocket;
  private nextId = 1;
  private pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();

  constructor(wsUrl: string) {
    this.ws = new WebSocket(wsUrl);
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(String(ev.data)) as { id?: number; error?: unknown; result?: unknown };
      if (msg.id !== undefined && this.pending.has(msg.id)) {
        const entry = this.pending.get(msg.id)!;
        this.pending.delete(msg.id);
        if (msg.error) entry.reject(new Error(JSON.stringify(msg.error)));
        else entry.resolve(msg.result);
      }
    };
  }

  ready(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.ws.readyState === WebSocket.OPEN) return resolve();
      this.ws.onopen = () => resolve();
      this.ws.onerror = () => reject(new Error('CDP WebSocket connection failed'));
    });
  }

  send<T = unknown>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve: resolve as (v: unknown) => void, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close(): void {
    try {
      this.ws.close();
    } catch {}
  }
}

async function waitForCdpReady(port: number): Promise<{ webSocketDebuggerUrl: string }> {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) return (await res.json()) as { webSocketDebuggerUrl: string };
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for isolated browser CDP on port ${port}`);
}

async function withIsolatedBrowser<T>(fn: (port: number, browserCdp: CdpSession) => Promise<T>): Promise<T> {
  const browserExe = findBrowserExecutable();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hankan-yt-cdp-'));
  const proc = spawn(
    browserExe,
    [
      '--headless=new',
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${userDataDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      '--mute-audio',
      '--window-size=1280,800',
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  let browserCdp: CdpSession | null = null;
  try {
    const ver = await waitForCdpReady(CDP_PORT);
    browserCdp = new CdpSession(ver.webSocketDebuggerUrl);
    await browserCdp.ready();
    return await fn(CDP_PORT, browserCdp);
  } finally {
    browserCdp?.close();
    try {
      proc.kill('SIGKILL');
    } catch {}
    await new Promise((r) => setTimeout(r, 400));
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }
}

function parseTranscriptText(raw: string): { chapters: string[]; segments: TranscriptSegment[] } {
  const lines = raw
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const segments: TranscriptSegment[] = [];
  const chapters: string[] = [];
  let curChapter = '';
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.startsWith('Chapter ')) {
      curChapter = l;
      chapters.push(l);
      continue;
    }
    if (/^\d{1,2}:\d{2}(?::\d{2})?$/.test(l)) {
      const ts = l;
      let j = i + 1;
      if (j < lines.length && /\b(second|minute|hour)s?\b/i.test(lines[j])) j++;
      const textParts: string[] = [];
      while (
        j < lines.length &&
        !/^\d{1,2}:\d{2}(?::\d{2})?$/.test(lines[j]) &&
        !lines[j].startsWith('Chapter ')
      ) {
        textParts.push(lines[j]);
        j++;
      }
      const parts = ts.split(':').map(Number);
      const sec = parts.length === 3 ? parts[0] * 3600 + parts[1] * 60 + parts[2] : parts[0] * 60 + parts[1];
      if (textParts.length > 0) {
        segments.push({ ts, sec, chapter: curChapter || undefined, text: textParts.join(' ') });
      }
      i = j - 1;
    }
  }
  return { chapters, segments };
}

async function ensureRawYouTubeCache(refresh: boolean): Promise<VideosMetaCache> {
  fs.mkdirSync(TX_DIR, { recursive: true });

  let meta: VideosMetaCache | null = null;
  if (!refresh && fs.existsSync(META_PATH)) {
    meta = JSON.parse(fs.readFileSync(META_PATH, 'utf8')) as VideosMetaCache;
  }

  const requiredPlaylists = [...new Set(PLAYLIST_SLICES.map((s) => s.playlistId))];
  const needMeta =
    refresh ||
    !meta ||
    requiredPlaylists.some((plId) => !meta!.playlistCache?.[plId]?.videos?.length);

  const missingTxIds = (): string[] => {
    if (!meta) return [];
    const ids = [...new Set(Object.values(meta.playlistCache).flatMap((p) => p.videos.map((v) => v.videoId)))];
    if (refresh) return ids;
    return ids.filter((id) => {
      const fp = path.join(TX_DIR, `${id}.json`);
      if (!fs.existsSync(fp)) return true;
      try {
        const j = JSON.parse(fs.readFileSync(fp, 'utf8')) as TranscriptCache;
        return !j.ok || !j.segments?.length;
      } catch {
        return true;
      }
    });
  };

  if (!needMeta && missingTxIds().length === 0) {
    return meta!;
  }

  return await withIsolatedBrowser(async (port, browserCdp) => {
    if (needMeta) {
      const { targetId } = await browserCdp.send<{ targetId: string }>('Target.createTarget', {
        url: 'about:blank',
        newWindow: true,
      });
      const cdp = new CdpSession(`ws://127.0.0.1:${port}/devtools/page/${targetId}`);
      await cdp.ready();
      await cdp.send('Page.enable');
      await cdp.send('Runtime.enable');

      const playlistCache: VideosMetaCache['playlistCache'] = {};
      for (const plId of requiredPlaylists) {
        await cdp.send('Page.navigate', { url: `https://www.youtube.com/playlist?list=${plId}` });
        await new Promise((r) => setTimeout(r, 3500));
        const res = await cdp.send<{ result: { value: { plTitle: string; videos: PlaylistVideoItem[] } } }>(
          'Runtime.evaluate',
          {
            expression: `(() => {
              const yt = window.ytInitialData;
              const plTitle = yt?.metadata?.playlistMetadataRenderer?.title || document.title;
              const els = [...document.querySelectorAll('ytd-playlist-video-renderer, yt-lockup-view-model')];
              const videos = [];
              for (let i = 0; i < els.length; i++) {
                const el = els[i];
                const a = el.querySelector('a#video-title, a[href*="/watch?v="]');
                const href = a?.href || '';
                const m = href.match(/[?&]v=([^&]+)/);
                if (!m) continue;
                const titleEl = el.querySelector('#video-title, h3, yt-lockup-metadata-view-model a');
                const title = (titleEl?.getAttribute('title') || titleEl?.textContent || '').trim();
                videos.push({ videoIndex: i + 1, videoId: m[1], listTitle: title });
              }
              return { plTitle, videos };
            })()`,
            returnByValue: true,
          },
        );
        playlistCache[plId] = res.result.value;
        console.log(`[yt-meta] ${plId}: ${playlistCache[plId].videos.length} videos`);
      }

      const uniqueIds = [
        ...new Set(Object.values(playlistCache).flatMap((p) => p.videos.map((v) => v.videoId))),
      ];
      const watchRes = await cdp.send<{ result: { value: Record<string, WatchMeta> } }>('Runtime.evaluate', {
        expression: `(async () => {
          const ids = ${JSON.stringify(uniqueIds)};
          const results = {};
          let idx = 0;
          async function worker() {
            while (idx < ids.length) {
              const vid = ids[idx++];
              const html = await (await fetch('/watch?v=' + vid)).text();
              const m = html.match(/var ytInitialPlayerResponse\\s*=\\s*(\\{.+?\\});var meta/s)
                || html.match(/ytInitialPlayerResponse\\s*=\\s*(\\{.+?\\});\\s*(?:var|<\\/script>)/s);
              if (m) {
                const j = JSON.parse(m[1]);
                results[vid] = {
                  title: j?.videoDetails?.title || '',
                  lengthSeconds: Number(j?.videoDetails?.lengthSeconds || 0),
                  shortDescription: j?.videoDetails?.shortDescription || '',
                  tracks: (j?.captions?.playerCaptionsTracklistRenderer?.captionTracks || []).map(t => ({
                    lang: t.languageCode, kind: t.kind || '', name: t.name?.simpleText || ''
                  }))
                };
              }
            }
          }
          await Promise.all(Array.from({ length: 6 }, () => worker()));
          return results;
        })()`,
        awaitPromise: true,
        returnByValue: true,
      });

      meta = {
        fetchedAt: new Date().toISOString(),
        playlistCache,
        watchMeta: watchRes.result.value,
      };
      fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 2));
      cdp.close();
    }

    const todoIds = missingTxIds();
    if (todoIds.length > 0) {
      console.log(`[yt-tx] fetching transcripts for ${todoIds.length} videos via CDP ${port}...`);
      const WORKERS = 4;
      let nextIdx = 0;
      let done = 0;

      async function worker() {
        const { targetId } = await browserCdp.send<{ targetId: string }>('Target.createTarget', {
          url: 'about:blank',
          newWindow: true,
        });
        const cdp = new CdpSession(`ws://127.0.0.1:${port}/devtools/page/${targetId}`);
        await cdp.ready();
        await cdp.send('Page.enable');
        await cdp.send('Runtime.enable');

        while (true) {
          const i = nextIdx++;
          if (i >= todoIds.length) break;
          const vid = todoIds[i];
          let parsed: { chapters: string[]; segments: TranscriptSegment[] } | null = null;
          for (let attempt = 0; attempt < 2; attempt++) {
            await cdp.send('Page.navigate', { url: `https://www.youtube.com/watch?v=${vid}` });
            await new Promise((r) => setTimeout(r, 4000 + attempt * 2000));
            const res = await cdp.send<{ result: { value: { ok: boolean; text?: string } } }>('Runtime.evaluate', {
              expression: `(async () => {
                const v = document.querySelector('video');
                if (v) v.pause();
                const expandBtn = document.querySelector('#expand');
                if (expandBtn) { expandBtn.scrollIntoView(); expandBtn.click(); }
                await new Promise(r => setTimeout(r, 800));
                const txBtn = document.querySelector('ytd-video-description-transcript-section-renderer button');
                if (!txBtn) return { ok: false };
                txBtn.scrollIntoView();
                txBtn.click();
                for (let k = 0; k < 25; k++) {
                  await new Promise(r => setTimeout(r, 300));
                  const panel = document.querySelector('ytd-engagement-panel-section-list-renderer[target-id="PAmodern_transcript_view"], ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-searchable-transcript"]');
                  if (panel && panel.getAttribute('visibility') === 'ENGAGEMENT_PANEL_VISIBILITY_EXPANDED' && (panel.innerText || '').length > 200) {
                    return { ok: true, text: panel.innerText };
                  }
                }
                return { ok: false };
              })()`,
              awaitPromise: true,
              returnByValue: true,
            });
            if (res.result.value?.ok && res.result.value.text) {
              parsed = parseTranscriptText(res.result.value.text);
              if (parsed.segments.length > 0) break;
            }
          }
          const cacheObj: TranscriptCache = {
            videoId: vid,
            extractedAt: new Date().toISOString(),
            ok: Boolean(parsed && parsed.segments.length > 0),
            chapters: parsed?.chapters ?? [],
            segments: parsed?.segments ?? [],
          };
          fs.writeFileSync(path.join(TX_DIR, `${vid}.json`), JSON.stringify(cacheObj));
          done++;
          if (done % 10 === 0 || done === todoIds.length) {
            console.log(`[yt-tx] progress ${done}/${todoIds.length} (last=${vid}, segs=${cacheObj.segments.length})`);
          }
        }
        cdp.close();
      }

      await Promise.all(Array.from({ length: WORKERS }, () => worker()));
    }

    return meta!;
  });
}

// ---------- Linguistic & Disambiguation Helpers (Strict Anti-Leakage) ----------

function normVi(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const KANA_MAP: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', を: 'o', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  きゃ: 'kya', きゅ: 'kyu', きょ: 'kyo',
  しゃ: 'sha', しゅ: 'shu', しょ: 'sho',
  ちゃ: 'cha', ちゅ: 'chu', ちょ: 'cho',
  にゃ: 'nya', にゅ: 'nyu', にょ: 'nyo',
  ひゃ: 'hya', ひゅ: 'hyu', ひょ: 'hyo',
  みゃ: 'mya', みゅ: 'myu', みょ: 'myo',
  りゃ: 'rya', りゅ: 'ryu', りょ: 'ryo',
  ぎゃ: 'gya', ぎゅ: 'gyu', ぎょ: 'gyo',
  じゃ: 'ja', じゅ: 'ju', じょ: 'jo',
  びゃ: 'bya', びゅ: 'byu', びょ: 'byo',
  ぴゃ: 'pya', ぴゅ: 'pyu', ぴょ: 'pyo',
};

function kanaToRomaji(s: string): string {
  const h = s.replace(/[\u30A1-\u30F6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
  let out = '';
  for (let i = 0; i < h.length; i++) {
    const two = h.slice(i, i + 2);
    if (KANA_MAP[two]) {
      out += KANA_MAP[two];
      i++;
      continue;
    }
    if (h[i] === 'っ' && i + 1 < h.length) {
      const nxt = KANA_MAP[h.slice(i + 1, i + 3)] || KANA_MAP[h[i + 1]] || '';
      if (nxt) out += nxt[0];
      continue;
    }
    if (h[i] === 'ー') {
      out += out.slice(-1);
      continue;
    }
    out += KANA_MAP[h[i]] || '';
  }
  return out;
}

function parseMinnaLesson(title: string, slice: PlaylistSliceSpec, videoIndex: number): number {
  const m = title.match(/\b(?:bài|lesson)\s*(\d+)\b/i);
  if (m) return Number(m[1]);
  return slice.jlptLevel === 'N4' && slice.kind === 'grammar' ? videoIndex + 25 : videoIndex;
}

function parseSec(ts: string): number {
  const p = ts.split(':').map(Number);
  return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1];
}

function normJaPattern(s: string): string {
  return s
    .replace(/[～〜~\s。．、,\.・\/\(\)（）\[\]「」]/g, '')
    .replace(/^[0-9#]+/, '')
    .trim();
}

function computeHv(word: string, hanziDict: Record<string, { v?: string }>): string {
  const parts: string[] = [];
  for (const ch of word) {
    const rec = hanziDict[ch];
    if (rec?.v) {
      parts.push(rec.v.split(/[,;/]/)[0].trim().toLowerCase());
    }
  }
  return parts.join(' ').trim();
}

interface MaziiWord {
  word: string;
  phonetic: string;
  mean: string;
  group: string;
}

interface MaziiGrammar {
  key: string;
  value?: {
    title?: string;
    usages?: Array<{ explain?: string; synopsis?: string }>;
  };
}

// ---------- Main Extraction Logic ----------

async function main() {
  const refresh = process.argv.includes('--refresh');
  const meta = await ensureRawYouTubeCache(refresh);

  const maziiWords = JSON.parse(fs.readFileSync(MAZII_JLPT_PATH, 'utf8')) as MaziiWord[];
  const maziiGram = JSON.parse(fs.readFileSync(MAZII_GRAMMAR_PATH, 'utf8')) as MaziiGrammar[];
  const hanziDict = JSON.parse(fs.readFileSync(HANZI_PATH, 'utf8')) as Record<string, { v?: string }>;

  // Index Mazii N5/N4 grammar solely for syntax disambiguation of evidenced video chapters
  const mgByPat = new Map<string, MaziiGrammar[]>();
  for (const g of maziiGram) {
    if (g.key !== 'N5' && g.key !== 'N4') continue;
    const left = (g.value?.title || '').split('=>')[0].trim();
    const syn = (g.value?.usages?.[0]?.synopsis || '').replace(/<[^>]+>/g, ' ').trim();
    for (const cand of [left, ...left.split(/[\/・,]/), ...syn.split(/[\/・\n]/)]) {
      const k = normJaPattern(cand);
      if (k.length >= 1) {
        if (!mgByPat.has(k)) mgByPat.set(k, []);
        mgByPat.get(k)!.push(g);
      }
    }
  }

  // Index Mazii vocab senses (first 12 senses) strictly for disambiguating evidenced video chunks
  const STOP_SINGLE = new Set([
    'là', 'có', 'nó', 'cái', 'của', 'và', 'ở', 'cho', 'để', 'với', 'từ', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười',
    'số', 'này', 'đó', 'kia', 'gì', 'ai', 'đâu', 'làm', 'ra', 'vào', 'lên', 'xuống', 'người', 'hành', 'động', 'việc', 'thứ', 'rất', 'nhiều',
    'như', 'đều', 'cũng', 'thì', 'đã', 'đang', 'sẽ', 'bị', 'được', 'không', 'chưa', 'nếu', 'vì', 'nên', 'khi', 'lúc', 'những', 'các',
    'chính xác', 'phần', 'chung', 'bài', 'câu', 'lần', 'tiếng', 'tốt', 'hay', 'đúng', 'mới', 'cũ', 'ví dụ', 'trọng âm', 'âm', 'đọc',
    'sao', 'đây', 'thôi', 'nào', 'vậy', 'thế', 'rồi', 'lại', 'hơn', 'nhất', 'quá', 'còn', 'chỉ', 'mà', 'thật', 'đấy',
    'động từ', 'danh từ', 'tính từ', 'trợ từ', 'phó từ', 'chủ ngữ', 'vị ngữ', 'tân ngữ', 'thể', 'nhóm', 'cách', 'dạng', 'bản', 'giờ',
    'bao', 'hàn', 'tay', 'chính', 'cấp', 'làng', 'bóng', 'con', 'trong', 'vị', 'tư', 'hội', 'đường', 'mẫu', 'chỗ', 'bạn', 'nữa', 'thêm', 'hết', 'xong',
    'xem', 'xưa', 'vâng', 'ca', 'ngày', 'chợ', 'từ nay', 'cùng', 'điều', 'hiện', 'chuyển', 'nhân viên', 'tiết', 'tin', 'vũ trụ',
  ]);

  interface GlossEntry {
    m: MaziiWord;
    senseIdx: number;
    exact: boolean;
    romaji: string;
    isVerb: boolean;
  }
  const glossMap = new Map<string, GlossEntry[]>();
  for (const m of maziiWords) {
    if (!['5', '4', '3'].includes(m.group)) continue;
    const parts = (m.mean || '')
      .split(/[;,]/)
      .map((x) => normVi(x))
      .filter((x) => x.length >= 2 && x.length <= 42)
      .slice(0, 12);
    const firstReading = m.phonetic.split(/\s+/)[0] || '';
    const romaji = kanaToRomaji(firstReading);
    const isVerb = /[うくすつぬふむゆる]$/.test(m.word) || /[うくすつぬふむゆる]$/.test(firstReading);
    for (let pi = 0; pi < parts.length; pi++) {
      const p = parts[pi];
      const variants = [p];
      if (/^(sự|việc|cái|con)\s+/.test(p)) variants.push(p.replace(/^(sự|việc|cái|con)\s+/, ''));
      for (const v of variants) {
        if (STOP_SINGLE.has(v)) continue;
        if (!v.includes(' ') && v.length < 2) continue;
        if (!glossMap.has(v)) glossMap.set(v, []);
        glossMap.get(v)!.push({ m, senseIdx: pi, exact: v === p, romaji, isVerb });
      }
    }
  }

  // Core Minna kana/compound words spoken clearly in transcript but absent from mazii-jlpt.json
  const CORE_EVIDENCED_HINTS: Array<{
    w: string;
    r: string;
    m: string;
    cues: string[];
    phonRe: RegExp;
  }> = [
    { w: 'これ', r: 'これ', m: 'cái này', cues: ['cái này'], phonRe: /(?:khô đệ|kore|kh và âm đ)/ },
    { w: 'それ', r: 'それ', m: 'cái đó', cues: ['cái đó'], phonRe: /(?:sore|s và|sô đệ)/ },
    { w: 'あれ', r: 'あれ', m: 'cái kia', cues: ['cái kia'], phonRe: /(?:are|a đệ|o và)/ },
    { w: 'ここ', r: 'ここ', m: 'chỗ này; ở đây', cues: ['chỗ này', 'nơi này'], phonRe: /(?:koko|cô cô)/ },
    { w: 'そこ', r: 'そこ', m: 'chỗ đó; ở đó', cues: ['chỗ đó', 'nơi đó'], phonRe: /(?:soko|sô cô)/ },
    { w: 'あそこ', r: 'あそこ', m: 'chỗ kia; ở kia', cues: ['chỗ kia', 'nơi kia'], phonRe: /\basoko\b/ },
    { w: 'あります', r: 'あります', m: 'có; tồn tại (đồ vật)', cues: ['đồ vật'], phonRe: /(?:adimas|arimas)/ },
    { w: 'います', r: 'います', m: 'có; tồn tại (người, động vật)', cues: ['người và động vật'], phonRe: /(?:imas|tồn tại)/ },
    { w: 'スーパー', r: 'スーパー', m: 'siêu thị', cues: ['siêu thị'], phonRe: /\bsuper\b/ },
    { w: 'テニス', r: 'テニス', m: 'quần vợt; tennis', cues: ['quần vợt', 'tennis'], phonRe: /\b(tenis|tennis)\b/ },
    { w: '保証書', r: 'ほしょうしょ', m: 'phiếu bảo hành', cues: ['phiếu bảo hành'], phonRe: /phiếu bảo hành/ },
    { w: '領収書', r: 'りょうしゅうしょ', m: 'hóa đơn; biên lai', cues: ['hóa đơn', 'biên lai'], phonRe: /hóa đơn|biên lai/ },
    { w: '貯金', r: 'ちょきん', m: 'tiết kiệm tiền', cues: ['tiết kiệm tiền'], phonRe: /tiết kiệm tiền/ },
    {
      w: '届ける',
      r: 'とどける',
      m: 'chuyển đến; gửi đến',
      cues: ['chuyển đến', 'gửi đến'],
      phonRe: /(?:từ này|từ số|mang nghĩa).{0,25}(?:chuyển đến|gửi đến)/,
    },
    { w: 'あなた', r: 'あなた', m: 'bạn; anh/chị', cues: ['nó là bạn'], phonRe: /(?:từ số 3|anata)/ },
    { w: '世話', r: 'せわ', m: 'chăm sóc', cues: ['chăm sóc'], phonRe: /(?:từ số 3|mang nghĩa).{0,20}chăm sóc/ },
    { w: '信じる', r: 'しんじる', m: 'tin tưởng', cues: ['tin tưởng'], phonRe: /(?:từ đầu tiên|mang nghĩa).{0,20}tin tưởng/ },
  ];

  const SKIP_GRAMMAR_CHAPTER =
    /^(mở đầu|giới thiệu|luyện tập.*|tổng hợp.*|ôn tập.*|cùng đặt câu.*|lưu ý.*|một số lưu ý.*|hội thoại.*|cách đếm giờ|cách hỏi giờ|cách chia.*|tính từ là gì\??|bổ nghĩa là gì\??|đưa mệnh đề.*|chuyển câu.*|lượt bớt.*|chú ý.*|các th sử dụng.*|nhóm trong\s*-\s*nhóm ngoài|tổng hợp cách biến đổi.*)$/i;

  const CUE_RE =
    /(?:^|\s)(từ\s+(?:đầu\s+tiên|số\s+\d+|số\s+một|số\s+hai|số\s+ba|số\s+bốn|số\s+năm|số\s+sáu|số\s+bảy|số\s+tám|số\s+chín|số\s+mười|tiếp\s+theo|thứ\s+\d+|mới|cuối\s+cùng)|số\s+\d+\s+(?:của|là|nhá|nào|có\s+nghĩa)|đi\s+tiếp\s+(?:nhá|nào|sang|từ)|sang\s+từ|cụm\s+từ\s+(?:số|tiếp)|mẫu\s+câu\s+(?:số|tiếp)|chúng\s+ta\s+(?:đi\s+tiếp|sang\s+từ))/i;

  const playlistsSummary: Array<{
    playlistId: string;
    playlistTitle: string;
    kind: 'vocab' | 'grammar';
    jlptLevel: 'N5' | 'N4';
    rangeStart: number;
    rangeEnd: number;
    videoCount: number;
  }> = [];

  const extractedVocab: Array<{
    tempId: string;
    w: string;
    r: string;
    hv?: string;
    m: string;
    source: YouTubeSourceRef;
  }> = [];

  const extractedGrammar: Array<{
    tempId: string;
    t: string;
    syn: string;
    ex: string;
    note?: string;
    source: YouTubeSourceRef;
  }> = [];

  const gaps: Array<{ slice: string; videoIndex: number; videoId: string; reason: string }> = [];

  let vSeq = 0;
  let gSeq = 0;

  for (const slice of PLAYLIST_SLICES) {
    const pl = meta.playlistCache[slice.playlistId];
    assert.ok(pl, `Missing playlist cache for ${slice.playlistId}`);
    const videos = pl.videos.filter((v) => v.videoIndex >= slice.rangeStart && v.videoIndex <= slice.rangeEnd);
    assert.equal(
      videos.length,
      slice.rangeEnd - slice.rangeStart + 1,
      `Expected ${slice.rangeEnd - slice.rangeStart + 1} videos for ${slice.jlptLevel} ${slice.kind}, got ${videos.length}`,
    );

    playlistsSummary.push({
      playlistId: slice.playlistId,
      playlistTitle: pl.plTitle,
      kind: slice.kind,
      jlptLevel: slice.jlptLevel,
      rangeStart: slice.rangeStart,
      rangeEnd: slice.rangeEnd,
      videoCount: videos.length,
    });

    for (const v of videos) {
      const wm = meta.watchMeta[v.videoId];
      const txPath = path.join(TX_DIR, `${v.videoId}.json`);
      const tx = JSON.parse(fs.readFileSync(txPath, 'utf8')) as TranscriptCache;
      const videoTitle = wm?.title || v.listTitle;
      const minnaLesson = parseMinnaLesson(videoTitle, slice, v.videoIndex);

      const baseSource: Omit<YouTubeSourceRef, 'extractionMethod'> = {
        playlistId: slice.playlistId,
        playlistTitle: pl.plTitle,
        jlptLevel: slice.jlptLevel,
        kind: slice.kind,
        videoIndex: v.videoIndex,
        videoId: v.videoId,
        videoTitle,
        videoUrl: `https://www.youtube.com/watch?v=${v.videoId}&list=${slice.playlistId}&index=${v.videoIndex}`,
        minnaLesson,
      };

      if (slice.kind === 'grammar') {
        const rawLines = (wm?.shortDescription || '')
          .split('\n')
          .map((s) => s.trim())
          .map((s) => s.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s*:?\s*(.+)$/))
          .filter((mm): mm is RegExpMatchArray => Boolean(mm))
          .map((mm) => ({ sec: parseSec(mm[1]), rawTitle: mm[2].trim() }));

        let added = 0;
        for (let i = 0; i < rawLines.length; i++) {
          const { sec, rawTitle } = rawLines[i];
          const nextSec = rawLines[i + 1]?.sec ?? 999999;
          const cleanT = rawTitle.replace(/^#\d+\s*/, '').replace(/^Ngữ pháp\s+/i, '').trim();
          if (!cleanT || SKIP_GRAMMAR_CHAPTER.test(cleanT) || /\bNhóm\s*[123]\s*$/i.test(cleanT)) continue;

          const segSlice = tx.segments.filter((s) => s.sec >= sec && s.sec < nextSec);
          const ex = segSlice
            .slice(0, 4)
            .map((s) => s.text)
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 260);

          const mgHits = mgByPat.get(normJaPattern(cleanT));
          const syn =
            mgHits?.[0]?.value?.usages?.[0]?.synopsis?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() ||
            cleanT;

          gSeq++;
          extractedGrammar.push({
            tempId: `yg:${slice.jlptLevel.toLowerCase()}:${minnaLesson}:${gSeq}`,
            t: cleanT,
            syn,
            ex: ex || `${cleanT} (Minna Bài ${minnaLesson})`,
            note: `Minna Bài ${minnaLesson} (${rawLines[i].sec}s)`,
            source: {
              ...baseSource,
              extractionMethod: segSlice.length > 0 ? 'transcript' : 'description',
            },
          });
          added++;
        }

        if (added === 0) {
          gaps.push({
            slice: `${slice.jlptLevel}_${slice.kind}`,
            videoIndex: v.videoIndex,
            videoId: v.videoId,
            reason: 'no_grammar_chapters_extracted',
          });
        }
      } else {
        // Vocab extraction strictly from evidenced transcript chunks
        const chunks: Array<{ ts: string; texts: string[] }> = [];
        let cur: { ts: string; texts: string[] } | null = null;
        for (const s of tx.segments) {
          if (CUE_RE.test(s.text)) {
            if (cur) chunks.push(cur);
            cur = { ts: s.ts, texts: [s.text] };
          } else if (cur) {
            cur.texts.push(s.text);
          }
        }
        if (cur) chunks.push(cur);

        const seenW = new Set<string>();
        let added = 0;

        for (const c of chunks) {
          const joined = c.texts.join(' ');
          const intro = joined.split(/\b(?:câu\s+ví\s+dụ|ví\s+dụ\s+của)\b/i)[0] || joined;
          const introNorm = normVi(intro);
          const chunkLooksVerb = /\b(động\s+từ|hành\s+động|v\s*sư|m\s*sư|khiêm\s+nhường|tôn\s+kính)\b/i.test(intro);

          let picked: { w: string; r: string; m: string } | null = null;

          for (const ch of CORE_EVIDENCED_HINTS) {
            if (seenW.has(ch.w)) continue;
            if (
              ch.cues.some((k) => introNorm.includes(k)) &&
              ch.phonRe.test(introNorm) &&
              /(?:nghĩa|chính là|nó là|đó là|từ số|từ đầu tiên)/.test(introNorm)
            ) {
              picked = { w: ch.w, r: ch.r, m: ch.m };
              break;
            }
          }

          if (!picked) {
            const defRe =
              /(?:(?:có\s+|mang\s+)?nghĩa(?:\s+của\s+(?:từ|nó|từ\s+này))?\s*(?:là\s+gì\s*(?:ạ|nhỉ|đây|đâu)?|đó\s+là|là)|(?:từ|động\s+từ|tính\s+từ|danh\s+từ)(?:\s+số\s+\d+)?(?:\s+(?:này|đó|của\s+các\s+bạn))?\s*(?:nó\s+)?(?:mang\s+nghĩa|có\s+nghĩa|chính\s+là|này\s+là|là)|(?:này|đó)\s+là|chính\s+là|tức\s+là)\s+([^,.?!]{2,60})/gi;
            const mMatches = [...intro.matchAll(defRe)];
            for (const mm of mMatches) {
              const raw = mm[1]
                .replace(/^(?:là|thì|chính\s+là|nó\s+là|tức\s+là|à|ờ|ơ|đó\s+là|đây\s+là|cũng\s+là|hành\s+động|việc|cái)\s+/gi, '')
                .replace(/^(?:là|thì|chính\s+là|nó\s+là|tức\s+là|à|ờ|ơ|hành\s+động|việc|cái)\s+/gi, '')
                .replace(
                  /\b(mọi người|các bạn|nhé|nhá|ạ|đấy|đúng không|nào|nhỉ|rồi|ok|đây|vậy thì|chúng ta|câu ví dụ|tức là|đọc là|khiêm nhường|tôn kính)\b.*$/gi,
                  '',
                )
                .trim();
              const phrase = normVi(raw);
              if (!phrase || /^(gì|sao|đâu|ai|nào|thế nào|như thế nào)/.test(phrase)) continue;
              const words = phrase.split(' ');
              for (let len = Math.min(words.length, 5); len >= 1; len--) {
                const sub = words.slice(0, len).join(' ');
                if (STOP_SINGLE.has(sub)) continue;
                const hits = glossMap.get(sub);
                if (hits?.length) {
                  const targetGrp = slice.jlptLevel === 'N5' ? '5' : '4';
                  const filtered = hits.filter(
                    (h) => h.m.group === '5' || h.m.group === '4' || (sub.includes(' ') && h.m.group === '3'),
                  );
                  if (!filtered.length) continue;
                  const sorted = [...filtered].sort((a, b) => {
                    const pa = a.romaji.length >= 4 && introNorm.includes(a.romaji.slice(0, 4)) ? -5 : 0;
                    const pb = b.romaji.length >= 4 && introNorm.includes(b.romaji.slice(0, 4)) ? -5 : 0;
                    const va = chunkLooksVerb && a.isVerb ? -3 : !chunkLooksVerb && a.senseIdx === 0 ? -1 : 0;
                    const vb = chunkLooksVerb && b.isVerb ? -3 : !chunkLooksVerb && b.senseIdx === 0 ? -1 : 0;
                    const sa =
                      pa +
                      va +
                      (a.m.group === targetGrp ? 0 : a.m.group === '5' || a.m.group === '4' ? 2 : 5) +
                      (a.exact ? 0 : 1.5) +
                      a.senseIdx * 0.4;
                    const sb =
                      pb +
                      vb +
                      (b.m.group === targetGrp ? 0 : b.m.group === '5' || b.m.group === '4' ? 2 : 5) +
                      (b.exact ? 0 : 1.5) +
                      b.senseIdx * 0.4;
                    return sa - sb;
                  });
                  const pick = sorted[0].m;
                  if (!seenW.has(pick.word)) {
                    picked = {
                      w: pick.word,
                      r: pick.phonetic.split(/\s+/)[0] || pick.word,
                      m: sub,
                    };
                  }
                  break;
                }
              }
              if (picked) break;
            }
          }

          if (picked && !seenW.has(picked.w)) {
            seenW.add(picked.w);
            vSeq++;
            const hv = computeHv(picked.w, hanziDict);
            extractedVocab.push({
              tempId: `yv:${slice.jlptLevel.toLowerCase()}:${minnaLesson}:${vSeq}`,
              w: picked.w,
              r: picked.r,
              ...(hv ? { hv } : {}),
              m: picked.m,
              source: {
                ...baseSource,
                extractionMethod: 'captions+normalized',
              },
            });
            added++;
          }
        }

        if (added === 0) {
          gaps.push({
            slice: `${slice.jlptLevel}_${slice.kind}`,
            videoIndex: v.videoIndex,
            videoId: v.videoId,
            reason: 'no_vocab_items_extracted',
          });
        }
      }
    }
  }

  const output = {
    extractedAt: new Date().toISOString(),
    playlists: playlistsSummary,
    gaps,
    vocab: extractedVocab,
    grammar: extractedGrammar,
  };

  fs.writeFileSync(OUT_PATH, JSON.stringify(output, null, 2));

  console.log('[youtube] Extraction summary:');
  console.log('  Playlists:', playlistsSummary);
  console.log('  Total vocab:', extractedVocab.length, `(N5=${extractedVocab.filter((x) => x.source.jlptLevel === 'N5').length}, N4=${extractedVocab.filter((x) => x.source.jlptLevel === 'N4').length})`);
  console.log('  Total grammar:', extractedGrammar.length, `(N5=${extractedGrammar.filter((x) => x.source.jlptLevel === 'N5').length}, N4=${extractedGrammar.filter((x) => x.source.jlptLevel === 'N4').length})`);
  console.log('  Gaps:', gaps.length);
  assert.equal(gaps.length, 0, `Expected 0 empty videos, found ${gaps.length}: ${JSON.stringify(gaps)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
