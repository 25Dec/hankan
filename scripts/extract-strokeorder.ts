import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DEFAULT_INPUT = path.join(ROOT, 'data/raw/coursera/hsk-extracted.json');
const OUT_DIR = path.join(ROOT, 'data/raw/strokeorder');
const MANIFEST_PATH = path.join(OUT_DIR, 'manifest.json');
const REA_EVIDENCE_REF = 'ev_ba6ee42425813c79cab473cc7be1328e33b4f1a2a77c79dd9e96dc0aee08fd73';
const CONCURRENCY = 5;
const MAX_RETRIES = 4;

const HAN_RE = /[\p{Script=Han}\u3007]/u;

export interface RawStrokeItem {
  o: string;
  m: string;
}

export interface RawStrokeOrderEntry {
  char: string;
  codepoint: string;
  status: 'ok' | 'missing';
  url: string;
  vb?: string;
  tf?: string;
  s?: RawStrokeItem[];
  reason?: string;
  fetchedAt: string;
}

function toCodepoint(char: string): string {
  return char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0');
}

function extractUniqueHanzi(texts: string[]): string[] {
  const seen = new Set<string>();
  for (const t of texts) {
    for (const ch of t) {
      if (HAN_RE.test(ch)) seen.add(ch);
    }
  }
  return [...seen];
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function hasPositivePageMarker(html: string): boolean {
  return (
    /<title>[^<]*Stroke Order/i.test(html) &&
    /<link[^>]+rel=["']canonical["'][^>]+href=["'][^"']*\/chinese\//i.test(html)
  );
}

async function fetchStrokeOrderChar(char: string): Promise<RawStrokeOrderEntry> {
  const codepoint = toCodepoint(char);
  const url = `https://www.strokeorder.com/chinese/${encodeURIComponent(char)}`;

  let lastErr: unknown;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    if (attempt > 0) {
      const backoffMs = 800 * 2 ** (attempt - 1) + Math.floor(Math.random() * 300);
      await sleep(backoffMs);
    }
    try {
      const res = await fetch(url, {
        headers: {
          'user-agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'accept-language': 'en-US,en;q=0.9',
        },
        signal: AbortSignal.timeout(20_000),
      });

      if (res.status === 429 || res.status >= 500) {
        lastErr = new Error(`HTTP ${res.status} for ${char} (${url})`);
        continue;
      }
      if (res.status !== 200) {
        throw new Error(`Unexpected HTTP ${res.status} for ${char} (${url})`);
      }

      const html = await res.text();
      if (!hasPositivePageMarker(html)) {
        lastErr = new Error(`Soft-block/WAF suspected (missing strokeorder.com marker) for ${char}`);
        continue;
      }

      const match = html.match(/const\s+characterJson\s*=\s*("[\s\S]*?");/);
      if (!match) {
        return {
          char,
          codepoint,
          status: 'missing',
          url,
          reason: 'characterJson_absent',
          fetchedAt: new Date().toISOString(),
        };
      }

      const parsed = JSON.parse(JSON.parse(match[1])) as {
        viewBox?: string;
        transform?: string;
        hanziStrokes?: Array<{ outline?: string; median?: string }>;
      };

      if (
        !parsed.viewBox ||
        !parsed.transform ||
        !Array.isArray(parsed.hanziStrokes) ||
        parsed.hanziStrokes.length === 0
      ) {
        throw new Error(`Malformed characterJson for ${char} (${url})`);
      }

      const s: RawStrokeItem[] = parsed.hanziStrokes.map((st, idx) => {
        if (typeof st.outline !== 'string' || typeof st.median !== 'string' || !st.outline || !st.median) {
          throw new Error(`Invalid stroke ${idx} for ${char}`);
        }
        return { o: st.outline, m: st.median };
      });

      return {
        char,
        codepoint,
        status: 'ok',
        url,
        vb: parsed.viewBox,
        tf: parsed.transform,
        s,
        fetchedAt: new Date().toISOString(),
      };
    } catch (err) {
      lastErr = err;
    }
  }

  throw new Error(`Failed to fetch stroke order for "${char}" after ${MAX_RETRIES + 1} attempts: ${String(lastErr)}`);
}

async function runPool<T, R>(items: T[], concurrency: number, fn: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;

  async function worker() {
    while (true) {
      const idx = nextIndex++;
      if (idx >= items.length) return;
      results[idx] = await fn(items[idx], idx);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

function readCached(filePath: string): RawStrokeOrderEntry | null {
  if (!fs.existsSync(filePath)) return null;
  try {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8')) as RawStrokeOrderEntry;
    if (data.status === 'ok' && data.vb && data.tf && Array.isArray(data.s) && data.s.length > 0) {
      return data;
    }
    if (data.status === 'missing' && data.reason) {
      return data;
    }
  } catch {}
  return null;
}

async function main() {
  const args = process.argv.slice(2);
  const refresh = args.includes('--refresh');
  const testMode = args.includes('--test');
  const charsArgIdx = args.indexOf('--chars');

  let chars: string[];
  let inputSource: string;

  if (testMode) {
    chars = ['我', '䶵'];
    inputSource = 'cli:--test';
  } else if (charsArgIdx !== -1 && args[charsArgIdx + 1]) {
    chars = extractUniqueHanzi([args[charsArgIdx + 1]]);
    inputSource = `cli:--chars`;
  } else {
    if (!fs.existsSync(DEFAULT_INPUT)) {
      console.error(`Input not found: ${DEFAULT_INPUT}`);
      console.error('Run extract-coursera.ts first, or pass --test / --chars 我,䶵 for smoke testing.');
      process.exit(1);
    }
    const raw = JSON.parse(fs.readFileSync(DEFAULT_INPUT, 'utf8')) as {
      vocab?: Array<{ w?: string; trad?: string }>;
    };
    const texts: string[] = [];
    for (const v of raw.vocab ?? []) {
      if (v.w) texts.push(v.w);
      if (v.trad) texts.push(v.trad);
    }
    const slideRoot = path.join(ROOT, 'data/raw/coursera/slide-knowledge');
    if (fs.existsSync(slideRoot)) {
      for (const sub of fs.readdirSync(slideRoot)) {
        const subDir = path.join(slideRoot, sub);
        if (!fs.statSync(subDir).isDirectory()) continue;
        for (const fn of fs.readdirSync(subDir)) {
          if (!fn.endsWith('.json')) continue;
          const sk = JSON.parse(fs.readFileSync(path.join(subDir, fn), 'utf8')) as {
            vocabFromSlides?: Array<{ w?: string }>;
          };
          for (const v of sk.vocabFromSlides ?? []) {
            if (v.w) texts.push(v.w);
          }
        }
      }
    }
    const s2twPath = path.join(ROOT, 'data/raw/opencc-s2tw.json');
    if (fs.existsSync(s2twPath)) {
      const s2tw = JSON.parse(fs.readFileSync(s2twPath, 'utf8')) as {
        dicts?: { STCharacters?: Record<string, string | string[]> };
      };
      const stChars = s2tw.dicts?.STCharacters ?? {};
      for (const ch of extractUniqueHanzi(texts)) {
        const mapped = stChars[ch];
        const tradCh = Array.isArray(mapped) ? mapped[0] : mapped;
        if (tradCh && tradCh !== ch) texts.push(tradCh);
      }
    }
    chars = extractUniqueHanzi(texts);
    inputSource = path.relative(ROOT, DEFAULT_INPUT).replace(/\\/g, '/');
  }

  assert.ok(chars.length > 0, 'No CJK characters found to extract.');
  fs.mkdirSync(OUT_DIR, { recursive: true });

  let cachedHits = 0;
  let fetchedCount = 0;

  const entries = await runPool(chars, CONCURRENCY, async (ch, idx) => {
    const cp = toCodepoint(ch);
    const filePath = path.join(OUT_DIR, `${cp}.json`);
    if (!refresh) {
      const cached = readCached(filePath);
      if (cached) {
        cachedHits++;
        return cached;
      }
    }
    const entry = await fetchStrokeOrderChar(ch);
    fs.writeFileSync(filePath, JSON.stringify(entry));
    fetchedCount++;
    if (fetchedCount % 100 === 0 || idx === chars.length - 1) {
      console.log(`[strokeorder] progress ${idx + 1}/${chars.length} (fetched=${fetchedCount}, cached=${cachedHits})`);
    }
    return entry;
  });

  if (testMode) {
    const wo = entries.find((e) => e.char === '我');
    const missing = entries.find((e) => e.char === '䶵');
    assert.equal(wo?.status, 'ok', 'Smoke test failed: 我 must resolve with status ok');
    assert.ok((wo?.s?.length ?? 0) === 7, `Expected 7 strokes for 我, got ${wo?.s?.length}`);
    assert.equal(missing?.status, 'missing', 'Smoke test failed: 䶵 must resolve with status missing');
    console.log('Smoke test PASSED:', {
      wo: { char: wo?.char, strokes: wo?.s?.length, vb: wo?.vb, tf: wo?.tf },
      missing: { char: missing?.char, status: missing?.status, reason: missing?.reason },
    });
    return;
  }

  const missingChars = entries
    .filter((e) => e.status === 'missing')
    .map((e) => ({ char: e.char, codepoint: e.codepoint, url: e.url, reason: e.reason ?? 'missing' }));
  const coveredCount = entries.length - missingChars.length;
  const charFiles: Record<string, string> = {};
  for (const e of entries) {
    charFiles[e.char] = `${e.codepoint}.json`;
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    source: 'https://www.strokeorder.com',
    reaEvidenceRef: REA_EVIDENCE_REF,
    inputSource,
    totalChars: entries.length,
    coveredCount,
    missingCount: missingChars.length,
    missingChars,
    charFiles,
  };
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  console.log(
    `[strokeorder] done: total=${entries.length}, covered=${coveredCount}, missing=${missingChars.length}, cached=${cachedHits}, fetched=${fetchedCount}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
