import { execFileSync } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const CJK_RE = /[\u3400-\u9fff\uf900-\ufaff]/;
const OUT_FILE = resolve('data/raw/jmdict-jlpt-en.json');
const HANKAN_FILE = resolve('public/data/hankan.json');
const CACHE_DIR = join(tmpdir(), 'hankan-jmdict');

interface JmEntry {
  id: string;
  kanji: Array<{ common: boolean; text: string }>;
  kana: Array<{ common: boolean; text: string }>;
  sense: Array<{
    partOfSpeech: string[];
    misc?: string[];
    gloss: Array<{ lang: string; text: string }>;
  }>;
}

interface JmSlim {
  id: string;
  common: boolean;
  uk: boolean;
  kanji: string[];
  kana: string[];
  gloss: string;
}

const GODAN_I_TO_U: Record<string, string> = {
  い: 'う',
  き: 'く',
  ぎ: 'ぐ',
  し: 'す',
  ち: 'つ',
  に: 'ぬ',
  び: 'ぶ',
  み: 'む',
  り: 'る',
};

function formatGloss(entry: JmEntry): string {
  const parts: string[] = [];
  const seen = new Set<string>();
  for (const s of entry.sense.slice(0, 2)) {
    for (const g of s.gloss) {
      if (g.lang !== 'eng') continue;
      const text = g.text.trim();
      if (!text) continue;
      const key = text.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      parts.push(text);
      if (parts.length >= 3) break;
    }
    if (parts.length >= 3) break;
  }
  let out = parts.join('; ');
  if (out.length > 95 && parts.length > 1) {
    out = parts.slice(0, 2).join('; ');
  }
  return out;
}

function cleanForm(s: string): string {
  return s
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/^[～~・\s]+|[～~・\s]+$/g, '')
    .trim();
}

function deconjugateMasu(form: string): string[] {
  const out: string[] = [];
  if (!form.endsWith('ます')) return out;
  const stem = form.slice(0, -2);
  if (!stem) return out;

  // します -> noun stem & する
  if (stem.endsWith('し') && stem.length >= 2) {
    out.push(stem.slice(0, -1));
    out.push(`${stem.slice(0, -1)}する`);
  }
  // 来ます / きます -> 来る / くる
  if (stem.endsWith('来')) out.push(`${stem}る`);
  if (stem.endsWith('き')) out.push(`${stem.slice(0, -1)}くる`);

  // Ichidan: stem + る
  out.push(`${stem}る`);

  // Godan: last kana i-row -> u-row
  const last = stem.slice(-1);
  const uRow = GODAN_I_TO_U[last];
  if (uRow) {
    out.push(`${stem.slice(0, -1)}${uRow}`);
  }
  return out;
}

function generateCandidates(raw: string): string[] {
  const set = new Set<string>();
  const add = (s: string) => {
    const t = s.trim();
    if (t) set.add(t);
  };

  const base = cleanForm(raw);
  if (!base) return [];
  add(base);

  // Split slash/comma variants if any
  for (const seg of base.split(/\s*[/・、]\s*/)) {
    const c = cleanForm(seg);
    if (!c) continue;
    add(c);
    for (const d of deconjugateMasu(c)) add(d);
    if (c.endsWith('な') && c.length >= 2) add(c.slice(0, -1));
    if (c.endsWith('の') && c.length >= 2) add(c.slice(0, -1));
    if (c.endsWith('です') && c.length >= 3) add(c.slice(0, -2));
    if ((c.startsWith('お') || c.startsWith('ご')) && c.length >= 2) {
      add(c.slice(1));
      for (const d of deconjugateMasu(c.slice(1))) add(d);
    }
  }
  return [...set];
}

async function ensureJmdictJson(): Promise<{ jsonPath: string; releaseTag: string }> {
  await mkdir(CACHE_DIR, { recursive: true });
  const existing = (await readdir(CACHE_DIR)).filter((f) => /^jmdict-eng-.*\.json$/i.test(f));
  if (existing.length > 0) {
    const file = existing.sort().reverse()[0];
    return { jsonPath: join(CACHE_DIR, file), releaseTag: file.replace(/\.json$/i, '') };
  }

  console.log('Fetching latest scriptin/jmdict-simplified release metadata...');
  const relRes = await fetch('https://api.github.com/repos/scriptin/jmdict-simplified/releases/latest', {
    headers: { 'User-Agent': 'hankan-jmdict-extractor' },
  });
  if (!relRes.ok) throw new Error(`GitHub API failed: ${relRes.status} ${relRes.statusText}`);
  const rel = (await relRes.json()) as {
    tag_name: string;
    assets: Array<{ name: string; browser_download_url: string }>;
  };

  // Prefer full jmdict-eng-<ver>.json.zip (not examples, not tgz) for maximum N5-N4 coverage
  const asset =
    rel.assets.find((a) => /^jmdict-eng-\d.*\.json\.zip$/i.test(a.name)) ??
    rel.assets.find((a) => /^jmdict-eng-common-.*\.json\.zip$/i.test(a.name));
  if (!asset) throw new Error(`No jmdict-eng .json.zip asset found in release ${rel.tag_name}`);

  const zipPath = join(CACHE_DIR, asset.name);
  try {
    await stat(zipPath);
  } catch {
    console.log(`Downloading ${asset.name}...`);
    const dl = await fetch(asset.browser_download_url, {
      headers: { 'User-Agent': 'hankan-jmdict-extractor' },
    });
    if (!dl.ok || !dl.body) throw new Error(`Download failed: ${dl.status}`);
    await pipeline(Readable.fromWeb(dl.body as never), createWriteStream(zipPath));
  }

  console.log(`Extracting ${asset.name}...`);
  if (process.platform === 'win32') {
    execFileSync('powershell.exe', [
      '-NoProfile',
      '-Command',
      `Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${CACHE_DIR.replace(/'/g, "''")}' -Force`,
    ]);
  } else {
    execFileSync('unzip', ['-o', zipPath, '-d', CACHE_DIR]);
  }

  const after = (await readdir(CACHE_DIR)).filter((f) => /^jmdict-eng-.*\.json$/i.test(f));
  if (after.length === 0) throw new Error('Extracted archive did not contain jmdict-eng-*.json');
  const jsonFile = after.sort().reverse()[0];
  return { jsonPath: join(CACHE_DIR, jsonFile), releaseTag: rel.tag_name };
}

async function main() {
  const { jsonPath, releaseTag } = await ensureJmdictJson();
  console.log(`Loading ${jsonPath}...`);
  const jmRaw = JSON.parse(await readFile(jsonPath, 'utf8')) as {
    version?: string;
    dictDate?: string;
    words: JmEntry[];
  };

  const byKanji = new Map<string, JmSlim[]>();
  const byKana = new Map<string, JmSlim[]>();
  const byPair = new Map<string, JmSlim[]>();

  for (const w of jmRaw.words) {
    const gloss = formatGloss(w);
    if (!gloss) continue;
    const kanji = w.kanji.map((k) => k.text);
    const kana = w.kana.map((r) => r.text);
    const common = w.kanji.some((k) => k.common) || w.kana.some((r) => r.common);
    const uk = Boolean(w.sense[0]?.misc?.includes('uk'));
    const slim: JmSlim = { id: w.id, common, uk, kanji, kana, gloss };
    for (const k of kanji) {
      const arr = byKanji.get(k) ?? [];
      arr.push(slim);
      byKanji.set(k, arr);
      for (const r of kana) {
        const key = `${k}|${r}`;
        const pArr = byPair.get(key) ?? [];
        pArr.push(slim);
        byPair.set(key, pArr);
      }
    }
    for (const r of kana) {
      const arr = byKana.get(r) ?? [];
      arr.push(slim);
      byKana.set(r, arr);
    }
  }

  const sortBest = (list: JmSlim[], preferKana = false) =>
    [...list].sort((a, b) => {
      if (a.common !== b.common) return Number(b.common) - Number(a.common);
      if (preferKana) {
        const aKanaPref = Number(a.kanji.length === 0 || a.uk);
        const bKanaPref = Number(b.kanji.length === 0 || b.uk);
        if (aKanaPref !== bKanaPref) return bKanaPref - aKanaPref;
      }
      return Number(a.id) - Number(b.id);
    });

  const hankan = JSON.parse(await readFile(HANKAN_FILE, 'utf8')) as {
    jlpt: Array<{ id: string; w: string; r: string; m: string; mEn?: string; level: string }>;
  };

  const entries: Record<string, string> = {};
  const unmatched: Array<{ w: string; r: string; m: string; level: string }> = [];
  let alreadyHad = 0;
  let matchedCount = 0;

  for (const j of hankan.jlpt) {
    if (j.mEn?.trim()) {
      alreadyHad++;
      continue;
    }

    const wCands = generateCandidates(j.w);
    const rSegments = (j.r || j.w).split(/\s*\/\s*/).map((s) => s.trim()).filter(Boolean);
    const hasKanji = CJK_RE.test(j.w);

    const foundGlosses: string[] = [];
    const seenIds = new Set<string>();

    // Try matching each reading segment separately so multi-reading entries (e.g. 降ります: ふります / おります) get both senses
    for (const rSeg of rSegments.length > 0 ? rSegments : ['']) {
      const rCands = generateCandidates(rSeg);
      let hit: JmSlim | undefined;

      if (hasKanji) {
        // 1. Exact (kanji, kana) pair
        outerPair: for (const wc of wCands) {
          for (const rc of rCands) {
            const list = byPair.get(`${wc}|${rc}`);
            if (list && list.length > 0) {
              hit = sortBest(list)[0];
              break outerPair;
            }
          }
        }
        // 2. Exact kanji match (fallback if reading has minor formatting diff)
        if (!hit) {
          for (const wc of wCands) {
            const list = byKanji.get(wc);
            if (list && list.length > 0) {
              hit = sortBest(list)[0];
              break;
            }
          }
        }
      }

      // 3. Kana match (primary for kana-only words, fallback for kanji words with rare orthography)
      if (!hit) {
        const kanaPool = hasKanji ? rCands : [...wCands, ...rCands];
        for (const kc of kanaPool) {
          const list = byKana.get(kc);
          if (list && list.length > 0) {
            hit = sortBest(list, !hasKanji)[0];
            break;
          }
        }
      }

      if (hit && !seenIds.has(hit.id)) {
        seenIds.add(hit.id);
        foundGlosses.push(hit.gloss);
      }
    }

    if (foundGlosses.length > 0) {
      entries[j.w] = foundGlosses.join(' / ');
      matchedCount++;
    } else {
      unmatched.push({ w: j.w, r: j.r, m: j.m, level: j.level });
    }
  }

  const out = {
    _meta: {
      source: 'JMdict (EDRDG) via scriptin/jmdict-simplified',
      releaseTag,
      dictDate: jmRaw.dictDate ?? null,
      license: 'CC BY-SA 4.0 (Electronic Dictionary Research and Development Group)',
      generatedAt: new Date().toISOString(),
      jlptTotal: hankan.jlpt.length,
      alreadyHadUdemyEn: alreadyHad,
      matchedFromJmdict: matchedCount,
      unmatchedCount: unmatched.length,
    },
    entries,
  };

  await writeFile(OUT_FILE, JSON.stringify(out, null, 2) + '\n', 'utf8');
  const sizeKb = ((await stat(OUT_FILE)).size / 1024).toFixed(1);
  console.log('=== JMDICT JLPT EN EXTRACTION DONE ===');
  console.log({
    outFile: OUT_FILE,
    sizeKb: `${sizeKb} KB`,
    alreadyHadUdemyEn: alreadyHad,
    matchedFromJmdict: matchedCount,
    totalWithEn: alreadyHad + matchedCount,
    coveragePct: `${(((alreadyHad + matchedCount) / hankan.jlpt.length) * 100).toFixed(1)}%`,
    unmatchedCount: unmatched.length,
    sampleUnmatched: unmatched.slice(0, 20).map((u) => `${u.w} (${u.r}): ${u.m}`),
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
