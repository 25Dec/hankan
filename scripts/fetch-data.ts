import { createDecipheriv, createHash } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

export interface RawMaziiWord {
  id: string;
  word: string;
  phonetic: string;
  mean: string;
  group: string;
}

export interface RawHanziiWord {
  w: string;
  p: string;
  m: string;
  m_en?: string;
  m_ja?: string;
  level?: string;
}

export interface RawMaziiGrammar {
  id: string;
  key: string;
  value: {
    level?: string;
    title?: string;
    usages?: Array<{ synopsis?: string; explain?: string; note?: string; mean?: string }>;
  };
}

export interface RawMaziiKanji {
  id: string;
  kanji: string;
  level: string;
  mean?: string;
  kun?: string;
  on?: string;
  stroke_count?: string;
  detail?: string;
  examples?: Array<{ w?: string; m?: string; h?: string; p?: string }>;
}

export interface RawMaziiRichWord {
  word: string;
  phonetic?: string;
  short_mean?: string;
  han?: string | null;
  level?: string[] | null;
  opposite_word?: string[] | null;
}

export interface RawSpecializedTreeNode {
  code: string;
  items?: Array<{ code: string; word_total?: { javi?: number } }>;
  word_total?: { javi?: number };
}

export interface RawSpecializedMeta {
  labels: Record<string, string>;
  tree: RawSpecializedTreeNode[];
}

export interface RawHanziiPremiumCategory {
  p: string;
  n_vi?: string;
  n_en?: string;
  notebooks_count?: number;
}

export interface RawHanziiGrammar {
  id?: string | number;
  _id?: string;
  title?: string;
  level?: string;
  keywords?: string;
  use_for?: string;
  contents?: string[];
  queryLevel?: string;
}

const RAW_DIR = resolve('data/raw');
const SPEC_RAW_DIR = join(RAW_DIR, 'specialized');
const HANZII_PREM_RAW_DIR = join(RAW_DIR, 'hanzii-premium');
const JLPT_LEVELS = [5, 4, 3, 2, 1] as const;
const HSK_SLUGS = ['hsk_1', 'hsk_2', 'hsk_3', 'hsk_4', 'hsk_5', 'hsk_6', 'hsk_7-9'] as const;
const TOCFL_SLUGS = ['tocfl_1', 'tocfl_2', 'tocfl_3', 'tocfl_4', 'tocfl_5-6'] as const;
const BY_KIND_KEYS = ['vi', 'vt', 'prt'] as const;

const HANZII_GRAMMAR_FREE = [
  { key: 'HSK1', label: 'HSK 1' },
  { key: 'HSK2', label: 'HSK 2' },
] as const;

const HANZII_GRAMMAR_VIP = [
  { key: 'HSK3', label: 'HSK 3' },
  { key: 'HSK4', label: 'HSK 4' },
  { key: 'HSK5', label: 'HSK 5' },
  { key: 'HSK6', label: 'HSK 6' },
  { key: '高等', label: 'HSK 7-9' },
  { key: 'Dịch', label: 'Dịch' },
  { key: 'Li hợp', label: 'Li hợp' },
] as const;

// Hanzii search API response envelope decoder (AES-256-CBC, 16-byte IV prefix)
const HANZII_CRYPTO_KEY = (() => {
  const bytes = Uint8Array.from(
    Buffer.from(
      'I2F6a0dYSRcybhgOVA9aM1o+ByE4GAd+Vx4MMzQWH2cDCgFlWzYWGE5bHEBRAHNSXys7Jjl/XFFSFmQaBhUJPzU0H0tdaBABMR4MBx0eBkgNHFAfBwd7GlRFAFw6UQYlMBobBg==',
      'base64',
    ),
  );
  bytes.reverse();
  const pepper = Buffer.from('myPepper123', 'utf8');
  for (let i = 0; i < bytes.length; i++) bytes[i] ^= pepper[i % pepper.length];
  return createHash('sha256').update(Buffer.from(bytes).toString('utf8')).digest();
})();

function decryptHanziiPayload<T>(b64: string): T {
  const raw = Buffer.from(b64, 'base64');
  const dec = createDecipheriv('aes-256-cbc', HANZII_CRYPTO_KEY, raw.subarray(0, 16));
  return JSON.parse(Buffer.concat([dec.update(raw.subarray(16)), dec.final()]).toString('utf8')) as T;
}

const STATIC_ASSETS = [
  { name: 'kanjimini.json', url: 'https://mazii.net/db/kanjimini.json' },
  { name: 'hanzi.json', url: 'https://hanzii.net/db/hanzi.json' },
  { name: 'opencc-s2tw.json', url: 'https://hanzii.net/db/opencc/s2tw.json' },
  { name: 'opencc-tw2s.json', url: 'https://hanzii.net/db/opencc/tw2s.json' },
] as const;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function exists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

async function fetchText(url: string, init?: RequestInit, retries = 3): Promise<string> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const res = await fetch(url, {
      ...init,
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        accept: 'application/json, text/plain, */*',
        ...init?.headers,
      },
    });
    if (res.ok) return await res.text();
    if ((res.status === 429 || res.status >= 500) && attempt < retries) {
      await sleep(1000 * attempt);
      continue;
    }
    throw new Error(`HTTP ${res.status} for ${url} — if blocked, export a browser HAR and re-run with --from-har <file.har>`);
  }
  throw new Error(`Unreachable retry failure for ${url}`);
}

async function fetchJson<T>(url: string, init?: RequestInit, retries = 3): Promise<T> {
  return JSON.parse(await fetchText(url, init, retries)) as T;
}

async function fetchMaziiJlpt(): Promise<RawMaziiWord[]> {
  const all: RawMaziiWord[] = [];
  const limit = 1000;
  for (const level of JLPT_LEVELS) {
    let page = 1;
    let total = Infinity;
    while ((page - 1) * limit < total) {
      const data = await fetchJson<{ status: number; total: number; results: RawMaziiWord[] }>(
        'https://mazii.net/api/jlpt',
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ query: level, limit, page, language: 'vi', keyword: '' }),
        },
      );
      total = data.total ?? 0;
      const batch = data.results ?? [];
      if (batch.length === 0) break;
      all.push(...batch.map((item) => ({ ...item, group: String(item.group || level) })));
      console.log(`[mazii:jlpt] N${level} page ${page}: +${batch.length} (${Math.min(page * limit, total)}/${total})`);
      page++;
      await sleep(200);
    }
  }
  return all;
}

async function fetchMaziiGrammar(): Promise<RawMaziiGrammar[]> {
  const all: RawMaziiGrammar[] = [];
  const limit = 100;
  for (const level of JLPT_LEVELS) {
    let page = 1;
    let total = Infinity;
    while ((page - 1) * limit < total) {
      const data = await fetchJson<{ total: number; results: RawMaziiGrammar[] }>(
        `https://mazii.net/api/jlptgrammar/${level}/${limit}/${page}/vi`,
      );
      total = data.total ?? 0;
      const batch = data.results ?? [];
      if (batch.length === 0) break;
      all.push(...batch);
      console.log(`[mazii:grammar] N${level} page ${page}: +${batch.length} (${Math.min(page * limit, total)}/${total})`);
      page++;
      await sleep(150);
    }
  }
  return all;
}

async function fetchMaziiKanji(): Promise<RawMaziiKanji[]> {
  const all: RawMaziiKanji[] = [];
  const limit = 100;
  for (const level of JLPT_LEVELS) {
    let page = 1;
    let total = Infinity;
    while ((page - 1) * limit < total) {
      const data = await fetchJson<{ total: number; results: RawMaziiKanji[] }>(
        'https://mazii.net/api/jlptkanji',
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ query: level, limit, page, language: 'vi', keyword: '' }),
        },
      );
      total = data.total ?? 0;
      const batch = data.results ?? [];
      if (batch.length === 0) break;
      all.push(...batch.map((k) => ({ ...k, level: String(k.level || level) })));
      console.log(`[mazii:kanji] N${level} page ${page}: +${batch.length} (${Math.min(page * limit, total)}/${total})`);
      page++;
      await sleep(150);
    }
  }
  return all;
}

async function fetchMaziiOpposite(): Promise<RawMaziiRichWord[]> {
  const all: RawMaziiRichWord[] = [];
  const limit = 1000;
  let page = 1;
  let total = Infinity;
  while ((page - 1) * limit < total) {
    const data = await fetchJson<{ total: number; results: RawMaziiRichWord[] }>(
      'https://mazii.net/api/search/opposite',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ dict: 'javi', page, limit }),
      },
    );
    total = data.total ?? 0;
    const batch = data.results ?? [];
    if (batch.length === 0) break;
    all.push(...batch);
    console.log(`[mazii:opposite] page ${page}: +${batch.length} (${Math.min(page * limit, total)}/${total})`);
    page++;
    await sleep(200);
  }
  return all;
}

async function fetchMaziiByKind(): Promise<Record<(typeof BY_KIND_KEYS)[number], RawMaziiRichWord[]>> {
  const out = { vi: [] as RawMaziiRichWord[], vt: [] as RawMaziiRichWord[], prt: [] as RawMaziiRichWord[] };
  const limit = 1000;
  for (const kind of BY_KIND_KEYS) {
    let page = 1;
    let total = Infinity;
    while ((page - 1) * limit < total) {
      const data = await fetchJson<{ total: number; results: RawMaziiRichWord[] }>(
        'https://mazii.net/api/search/by-kind',
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ dict: 'javi', page, limit, kind }),
        },
      );
      total = data.total ?? 0;
      const batch = data.results ?? [];
      if (batch.length === 0) break;
      out[kind].push(...batch);
      console.log(`[mazii:${kind}] page ${page}: +${batch.length} (${Math.min(page * limit, total)}/${total})`);
      page++;
      await sleep(200);
    }
  }
  return out;
}

async function fetchSpecializedMeta(): Promise<RawSpecializedMeta> {
  const vi = await fetchJson<{ specialized?: Record<string, string> }>('https://mazii.net/assets/i18n/vi.json');
  const labels = vi.specialized ?? {};

  // Discover the JS chunk that holds Mazii's specialized folder tree (`var xt=[{code:"veh"...`)
  const html = await fetchText('https://mazii.net/vi-VN/learning-hub/library');
  const chunkMatches = [...html.matchAll(/(?:chunk-[A-Z0-9]+\.js)/g)].map((m) => m[0]);
  const mainMatch = html.match(/main-[A-Z0-9]+\.js/)?.[0];
  const candidates = new Set<string>(chunkMatches);

  if (mainMatch) {
    const mainJs = await fetchText(`https://mazii.net/${mainMatch}`);
    for (const m of mainJs.matchAll(/chunk-[A-Z0-9]+\.js/g)) candidates.add(m[0]);
  }

  let tree: RawSpecializedTreeNode[] | null = null;
  for (const chunk of candidates) {
    const js = await fetchText(`https://mazii.net/${chunk}`);
    const idx = js.indexOf('var xt=[{code:"veh"');
    if (idx !== -1) {
      const end = js.indexOf('];', idx) + 1;
      // Parse the JS object-literal array safely by quoting bare keys
      const rawArr = js.slice(idx + 7, end);
      const jsonStr = rawArr
        .replace(/([{,])([a-zA-Z0-9_]+):/g, '$1"$2":')
        .replace(/:1e4/g, ':10000');
      tree = JSON.parse(jsonStr) as RawSpecializedTreeNode[];
      console.log(`[mazii:spec-meta] Extracted tree (${tree.length} top nodes) from ${chunk}`);
      break;
    }
  }
  if (!tree) throw new Error('Could not locate Mazii specialized tree in site chunks.');
  return { labels, tree };
}

async function fetchSpecializedTopics(meta: RawSpecializedMeta, force: boolean): Promise<void> {
  await mkdir(SPEC_RAW_DIR, { recursive: true });
  const leafCodes: Array<{ code: string; expected: number }> = [];
  for (const node of meta.tree) {
    if (Array.isArray(node.items)) {
      for (const it of node.items) leafCodes.push({ code: it.code, expected: it.word_total?.javi ?? 0 });
    } else {
      leafCodes.push({ code: node.code, expected: node.word_total?.javi ?? 0 });
    }
  }

  const limit = 1000;
  let fetchedCount = 0;
  let skippedCount = 0;

  for (const { code, expected } of leafCodes) {
    if (expected === 0) continue;
    const outPath = join(SPEC_RAW_DIR, `${code}.json`);
    if (!force && (await exists(outPath))) {
      skippedCount++;
      continue;
    }
    const words: RawMaziiRichWord[] = [];
    let skip = 0;
    let total = Infinity;
    while (skip < total) {
      const data = await fetchJson<{
        total: number | { value: number };
        results: RawMaziiRichWord[];
      }>('https://mazii.net/api/specialized/words', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind: '', field: code, dict: 'javi', skip, limit, order: 'asc' }),
      });
      total = typeof data.total === 'number' ? data.total : (data.total?.value ?? 0);
      const batch = data.results ?? [];
      if (batch.length === 0) break;
      words.push(...batch);
      skip += batch.length;
      if (batch.length < limit) break;
      await sleep(120);
    }
    await writeFile(outPath, JSON.stringify(words));
    fetchedCount++;
    if (fetchedCount % 15 === 0 || words.length >= 1000) {
      console.log(`[mazii:spec] ${code}: ${words.length} words (${fetchedCount} topics fetched)`);
    }
    await sleep(100);
  }
  console.log(`[mazii:spec] Done: fetched=${fetchedCount}, skipped=${skippedCount}`);
}

async function fetchHanziiNotebooks(slugs: readonly string[], prefix: string): Promise<RawHanziiWord[]> {
  const all: RawHanziiWord[] = [];
  const limit = 500;
  for (const slug of slugs) {
    const levelLabel = slug.replace(/^hsk_/, 'HSK ').replace(/^tocfl_/, 'TOCFL ');
    let page = 1;
    let total = Infinity;
    while ((page - 1) * limit < total) {
      const url = `https://api.hanzii.net/api/notebooks/free/${slug}?page=${page}&limit=${limit}`;
      const data = await fetchJson<{ total: number; result: RawHanziiWord[] }>(url);
      total = data.total ?? 0;
      const batch = data.result ?? [];
      if (batch.length === 0) break;
      all.push(...batch.map((item) => ({ ...item, level: levelLabel })));
      console.log(`[hanzii:${prefix}] ${slug} page ${page}: +${batch.length} (${Math.min(page * limit, total)}/${total})`);
      page++;
      await sleep(180);
    }
  }
  return all;
}

async function importFromHar(harPath: string) {
  const har = JSON.parse(await readFile(harPath, 'utf8')) as {
    log?: { entries?: Array<{ request: { url: string; postData?: { text?: string } }; response: { content?: { text?: string } } }> };
  };
  const entries = har.log?.entries ?? [];
  const mazii: RawMaziiWord[] = [];
  const hanziiHsk: RawHanziiWord[] = [];
  const hanziiTocfl: RawHanziiWord[] = [];

  for (const entry of entries) {
    const text = entry.response?.content?.text;
    if (!text) continue;
    const url = entry.request.url;
    if (url.includes('mazii.net/api/jlpt') && !url.includes('grammar') && !url.includes('kanji')) {
      const parsed = JSON.parse(text) as { results?: RawMaziiWord[] };
      const reqBody = entry.request.postData?.text ? (JSON.parse(entry.request.postData.text) as { query?: number }) : {};
      for (const item of parsed.results ?? []) {
        mazii.push({ ...item, group: String(item.group || reqBody.query || '') });
      }
    } else if (url.includes('api.hanzii.net/api/notebooks/free/')) {
      const m = url.match(/\/free\/((?:hsk|tocfl)_[^?]+)/);
      if (!m) continue;
      const slug = m[1];
      const levelLabel = slug.replace(/^hsk_/, 'HSK ').replace(/^tocfl_/, 'TOCFL ');
      const parsed = JSON.parse(text) as { result?: RawHanziiWord[] };
      const target = slug.startsWith('tocfl_') ? hanziiTocfl : hanziiHsk;
      for (const item of parsed.result ?? []) target.push({ ...item, level: levelLabel });
    }
  }

  await mkdir(RAW_DIR, { recursive: true });
  if (mazii.length) await writeFile(join(RAW_DIR, 'mazii-jlpt.json'), JSON.stringify(mazii));
  if (hanziiHsk.length) await writeFile(join(RAW_DIR, 'hanzii-hsk.json'), JSON.stringify(hanziiHsk));
  if (hanziiTocfl.length) await writeFile(join(RAW_DIR, 'hanzii-tocfl.json'), JSON.stringify(hanziiTocfl));
  console.log(`[har] Imported mazii=${mazii.length}, hsk=${hanziiHsk.length}, tocfl=${hanziiTocfl.length}`);
}

async function fetchIfMissing<T>(filename: string, force: boolean, fn: () => Promise<T>): Promise<T> {
  const outPath = join(RAW_DIR, filename);
  if (!force && (await exists(outPath))) {
    console.log(`[skip] ${filename} already exists`);
    return JSON.parse(await readFile(outPath, 'utf8')) as T;
  }
  const data = await fn();
  await writeFile(outPath, JSON.stringify(data));
  console.log(`[saved] ${outPath}`);
  return data;
}

async function fetchHanziiGrammarLevels(
  levels: ReadonlyArray<{ key: string; label: string }>,
  token?: string,
): Promise<RawHanziiGrammar[]> {
  const all: RawHanziiGrammar[] = [];
  const limit = 200;
  for (const { key, label } of levels) {
    let page = 1;
    let total = Infinity;
    while ((page - 1) * limit < total) {
      const url = `https://api2.hanzii.net/api/search/all/vi/grammar/?key=${encodeURIComponent(key)}&page=${page}&limit=${limit}`;
      const body = await fetchJson<{ data?: string; total?: number; result?: RawHanziiGrammar[] }>(
        url,
        token ? { headers: { authorization: token } } : undefined,
      );
      const parsed = body.data
        ? decryptHanziiPayload<{ total?: number; result?: RawHanziiGrammar[] }>(body.data)
        : body;
      total = parsed.total ?? 0;
      const batch = parsed.result ?? [];
      if (batch.length === 0) break;
      all.push(...batch.map((item) => ({ ...item, queryLevel: label })));
      console.log(`[hanzii:grammar] ${label} page ${page}: +${batch.length} (${Math.min(page * limit, total)}/${total})`);
      page++;
      await sleep(180);
    }
  }
  return all;
}

async function fetchHanziiPremium(token: string, force: boolean): Promise<void> {
  const meta = await fetchIfMissing<{ result: RawHanziiPremiumCategory[] }>(
    'hanzii-premium-meta.json',
    force,
    () => fetchJson<{ result: RawHanziiPremiumCategory[] }>('https://api.hanzii.net/api/category/premium'),
  );
  const categories = meta.result ?? [];
  await mkdir(HANZII_PREM_RAW_DIR, { recursive: true });

  const limit = 500;
  let fetched = 0;
  let skipped = 0;

  for (const cat of categories) {
    const slug = cat.p?.trim();
    if (!slug) continue;
    const outPath = join(HANZII_PREM_RAW_DIR, `${slug}.json`);
    if (!force && (await exists(outPath))) {
      skipped++;
      continue;
    }

    const words: RawHanziiWord[] = [];
    let page = 1;
    let total = Infinity;
    while ((page - 1) * limit < total) {
      const url = `https://api.hanzii.net/api/notebooks/premium/${encodeURIComponent(slug)}?page=${page}&limit=${limit}`;
      const res = await fetch(url, {
        headers: {
          'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          accept: 'application/json',
          authorization: token,
        },
      });
      if (res.status === 401 || res.status === 403) {
        throw new Error(`Hanzii VIP auth failed (HTTP ${res.status}) on "${slug}". Check that HANZII_TOKEN is fresh and belongs to an active VIP session.`);
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      const data = (await res.json()) as { total?: number; result?: RawHanziiWord[] };
      total = data.total ?? 0;
      const batch = data.result ?? [];
      if (batch.length === 0) break;
      words.push(...batch);
      page++;
      await sleep(180);
    }

    await writeFile(outPath, JSON.stringify(words));
    fetched++;
    if (fetched % 20 === 0 || fetched === 1) {
      console.log(`[hanzii:vip] ${slug}: ${words.length} words (${fetched}/${categories.length})`);
    }
    await sleep(120);
  }
  console.log(`[hanzii:vip] Done: fetched=${fetched}, skipped=${skipped}`);
}

async function main() {
  const args = process.argv.slice(2);
  const harIdx = args.indexOf('--from-har');
  if (harIdx !== -1) {
    const harPath = args[harIdx + 1];
    if (!harPath) throw new Error('Missing path after --from-har');
    await importFromHar(resolve(harPath));
    return;
  }

  const force = args.includes('--force');
  await mkdir(RAW_DIR, { recursive: true });

  await fetchIfMissing('mazii-jlpt.json', force, fetchMaziiJlpt);
  await fetchIfMissing('hanzii-hsk.json', force, () => fetchHanziiNotebooks(HSK_SLUGS, 'hsk'));
  await fetchIfMissing('hanzii-tocfl.json', force, () => fetchHanziiNotebooks(TOCFL_SLUGS, 'tocfl'));
  await fetchIfMissing('mazii-grammar.json', force, fetchMaziiGrammar);
  await fetchIfMissing('mazii-kanji.json', force, fetchMaziiKanji);
  await fetchIfMissing('mazii-opposite.json', force, fetchMaziiOpposite);
  await fetchIfMissing('mazii-by-kind.json', force, fetchMaziiByKind);

  await fetchIfMissing('hanzii-grammar-free.json', force, () => fetchHanziiGrammarLevels(HANZII_GRAMMAR_FREE));

  const specMeta = await fetchIfMissing('mazii-specialized-meta.json', force, fetchSpecializedMeta);
  await fetchSpecializedTopics(specMeta, force);

  const hanziiToken = process.env.HANZII_TOKEN?.trim();
  if (hanziiToken) {
    await fetchHanziiPremium(hanziiToken, force);
    await fetchIfMissing('hanzii-grammar-vip.json', force, () =>
      fetchHanziiGrammarLevels(HANZII_GRAMMAR_VIP, hanziiToken),
    );
  } else {
    console.log('[skip] Hanzii VIP notebooks & HSK 3-9 grammar (set HANZII_TOKEN env var to fetch)');
  }

  for (const asset of STATIC_ASSETS) {
    await fetchIfMissing(asset.name, force, () => fetchJson<unknown>(asset.url));
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
