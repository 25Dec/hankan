// Offline Bilingual Hanzi/Kanji Atlas builder.
// Reads data/raw/mazii-kanji.json (2,229 Kanji with radical/component decomposition),
// OpenCC s2tw/tw2s tables, and public/data/hankan.json (HSK 1-6 + JLPT N5-N2),
// then emits a compact public/data/kanji-atlas.json (~400 KB) for instant offline exploration.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

interface RawMaziiKanji {
  kanji: string;
  level?: string | number;
  freq?: number;
  stroke_count?: number;
  mean?: string;
  detail?: string;
  on?: string;
  kun?: string;
  comp?: string;
  compDetail?: Array<{ w?: string; h?: string | null }> | null;
}

interface RawHankan {
  hsk: Array<{ id: string; w: string; trad?: string; p: string; hv: string; m: string; level: string }>;
}

// Bidirectional radical/component variant normalization so searching or focusing 西 finds 要/票/煙 (覀), 人 finds 休/体 (亻), etc.
const VARIANT_TO_CANON: Record<string, string> = {
  '亻': '人',
  '𠆢': '人',
  '氵': '水',
  '氺': '水',
  '忄': '心',
  '⺗': '心',
  '扌': '手',
  '龵': '手',
  '讠': '言',
  '钅': '金',
  '覀': '西',
  '襾': '西',
  '艹': '草',
  '⺿': '草',
  '辶': '辵',
  '⻌': '辵',
  '犭': '犬',
  '灬': '火',
  '刂': '刀',
  '纟': '糸',
  '糹': '糸',
  '饣': '食',
  '飠': '食',
  '衤': '衣',
  '礻': '示',
  '⺡': '水',
  '⺘': '手',
  '⺖': '心',
  '⺾': '草',
  '⺍': '小',
  '⺕': 'ヨ',
  '牜': '牛',
  '王': '玉',
  '⺩': '玉',
  '罒': '网',
  '⺫': '目',
  '⺼': '肉',
  '⺮': '竹',
  '⻂': '衣',
  '⻃': '西',
  '⻊': '足',
  '⻖': '阝',
  '⻏': '阝',
};

const CANON_VARIANTS: Record<string, string[]> = {};
for (const [v, c] of Object.entries(VARIANT_TO_CANON)) {
  const arr = CANON_VARIANTS[c] ?? [];
  if (!arr.includes(v)) arr.push(v);
  CANON_VARIANTS[c] = arr;
}

const JLPT_RANK: Record<string, number> = { N5: 1, N4: 2, N3: 3, N2: 4, N1: 5 };

function normalizeJlptLevel(raw: string | number | undefined): string {
  const s = String(raw ?? '').trim().toUpperCase();
  if (/^N[1-5]$/.test(s)) return s;
  if (/^[1-5]$/.test(s)) return `N${s}`;
  return 'N1';
}

function splitReadings(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(/[\s、,・/／]+/)
    .map((x) => x.replace(/[-‐―.()（）]/g, '').trim())
    .filter(Boolean);
}

function toKatakana(s: string): string {
  return s.replace(/[\u3041-\u3096]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) + 0x60));
}

function firstMeaningLine(detail: string | undefined): string {
  if (!detail) return '';
  const first = detail
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l && !l.startsWith('VD:'));
  return (first ?? '').replace(/^\d+\.\s*/, '').replace(/\s*##\s*/g, '; ').trim();
}

function loadOpenCcMap(raw: unknown): Map<string, string> {
  const map = new Map<string, string>();
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [k, v] of Object.entries(raw as Record<string, string>)) {
      if (k.length === 1 && typeof v === 'string' && v.length > 0) {
        map.set(k, v.split(' ')[0]);
      }
    }
  }
  return map;
}

async function main() {
  const [maziiRaw, s2twRaw, tw2sRaw, hankanRaw] = await Promise.all([
    readFile(resolve('data/raw/mazii-kanji.json'), 'utf8').then((s) => JSON.parse(s) as RawMaziiKanji[]),
    readFile(resolve('data/raw/opencc-s2tw.json'), 'utf8').then((s) => JSON.parse(s)),
    readFile(resolve('data/raw/opencc-tw2s.json'), 'utf8').then((s) => JSON.parse(s)),
    readFile(resolve('public/data/hankan.json'), 'utf8').then((s) => JSON.parse(s) as RawHankan),
  ]);

  const s2tw = loadOpenCcMap(s2twRaw);
  const tw2s = loadOpenCcMap(tw2sRaw);

  // Single-char HSK info lookup (keyed by simplified, traditional, and shinjitai)
  const hskCharInfo = new Map<string, { simp: string; trad?: string; p: string; hskL: string; m: string }>();
  for (const h of hankanRaw.hsk) {
    if (h.w.length !== 1) continue;
    const info = { simp: h.w, trad: h.trad, p: h.p, hskL: h.level, m: h.m };
    if (!hskCharInfo.has(h.w)) hskCharInfo.set(h.w, info);
    if (h.trad && h.trad.length === 1 && !hskCharInfo.has(h.trad)) hskCharInfo.set(h.trad, info);
  }

  // First pass: index all 2,229 Kanji entries
  const byKanji = new Map<
    string,
    {
      k: string;
      simp?: string;
      trad?: string;
      hv: string;
      l: string;
      st: number;
      freq?: number;
      on: string;
      kun: string;
      onList: string[];
      p?: string;
      hskL?: string;
      m: string;
      d: string;
      comps: Array<{ k: string; hv?: string; raw?: string }>;
      variants?: string[];
    }
  >();

  for (const item of maziiRaw) {
    const k = item.kanji?.trim();
    if (!k || k.length !== 1 || byKanji.has(k)) continue;
    const l = normalizeJlptLevel(item.level);
    const hv = (item.mean ?? '').trim();
    const on = (item.on ?? '').trim();
    const kun = (item.kun ?? '').trim();
    const onList = [...new Set(splitReadings(on).map(toKatakana))];
    const d = (item.detail ?? '').trim();
    const m = firstMeaningLine(d) || hv;

    // Cross-match with HSK single-char info (direct, via tw2s, or via s2tw)
    const simpGuess = tw2s.get(k);
    const tradGuess = s2tw.get(k);
    const hskHit =
      hskCharInfo.get(k) ??
      (simpGuess ? hskCharInfo.get(simpGuess) : undefined) ??
      (tradGuess ? hskCharInfo.get(tradGuess) : undefined);

    const comps: Array<{ k: string; hv?: string; raw?: string }> = [];
    const seenComp = new Set<string>();
    if (Array.isArray(item.compDetail)) {
      for (const cd of item.compDetail) {
        const rawC = cd.w?.trim();
        if (!rawC || rawC === k) continue;
        const canon = VARIANT_TO_CANON[rawC] ?? rawC;
        if (canon === k || seenComp.has(canon)) continue;
        seenComp.add(canon);
        comps.push({
          k: canon,
          ...(cd.h ? { hv: cd.h.trim() } : {}),
          ...(rawC !== canon ? { raw: rawC } : {}),
        });
      }
    } else if (item.comp) {
      for (const ch of [...item.comp.trim()]) {
        if (!ch || ch === k) continue;
        const canon = VARIANT_TO_CANON[ch] ?? ch;
        if (canon === k || seenComp.has(canon)) continue;
        seenComp.add(canon);
        comps.push({ k: canon, ...(ch !== canon ? { raw: ch } : {}) });
      }
    }

    const variants = CANON_VARIANTS[k];
    byKanji.set(k, {
      k,
      ...(hskHit && hskHit.simp !== k ? { simp: hskHit.simp } : simpGuess && simpGuess !== k ? { simp: simpGuess } : {}),
      ...(tradGuess && tradGuess !== k ? { trad: tradGuess } : {}),
      hv,
      l,
      st: item.stroke_count ?? 0,
      ...(item.freq ? { freq: item.freq } : {}),
      on,
      kun,
      onList,
      ...(hskHit ? { p: hskHit.p, hskL: hskHit.hskL } : {}),
      m,
      d,
      comps,
      ...(variants ? { variants } : {}),
    });
  }

  // Second pass: build reverse edges (component -> derived kanji) + shared On'yomi labels
  const buildsByComp = new Map<string, Array<{ k: string; sharedOn?: string[] }>>();
  for (const entry of byKanji.values()) {
    for (const c of entry.comps) {
      const parent = byKanji.get(c.k);
      const sharedOn = parent
        ? entry.onList.filter((o) => parent.onList.includes(o))
        : [];
      const arr = buildsByComp.get(c.k) ?? [];
      arr.push({
        k: entry.k,
        ...(sharedOn.length > 0 ? { sharedOn } : {}),
      });
      buildsByComp.set(c.k, arr);
    }
  }

  // Sort builds by JLPT level (N5 -> N1), then sharedOn first, then stroke count
  for (const [compKey, arr] of buildsByComp) {
    arr.sort((a, b) => {
      const ea = byKanji.get(a.k);
      const eb = byKanji.get(b.k);
      const ra = JLPT_RANK[ea?.l ?? 'N1'] ?? 5;
      const rb = JLPT_RANK[eb?.l ?? 'N1'] ?? 5;
      if (ra !== rb) return ra - rb;
      const oa = a.sharedOn?.length ? 0 : 1;
      const ob = b.sharedOn?.length ? 0 : 1;
      if (oa !== ob) return oa - ob;
      return (ea?.st ?? 99) - (eb?.st ?? 99);
    });
    buildsByComp.set(compKey, arr);
  }

  // Build simplified-to-kanji lookup map for instant Chinese Simplified search
  const simpToKanji: Record<string, string> = {};
  for (const entry of byKanji.values()) {
    if (entry.simp && !byKanji.has(entry.simp) && !simpToKanji[entry.simp]) {
      simpToKanji[entry.simp] = entry.k;
    }
    if (entry.trad && !byKanji.has(entry.trad) && !simpToKanji[entry.trad]) {
      simpToKanji[entry.trad] = entry.k;
    }
    for (const v of entry.variants ?? []) {
      if (!byKanji.has(v)) simpToKanji[v] = entry.k;
    }
  }

  const entries = [...byKanji.values()].map((e) => {
    const builds = buildsByComp.get(e.k) ?? [];
    return {
      k: e.k,
      ...(e.simp ? { simp: e.simp } : {}),
      ...(e.trad ? { trad: e.trad } : {}),
      hv: e.hv,
      l: e.l,
      st: e.st,
      ...(e.freq ? { freq: e.freq } : {}),
      on: e.on,
      kun: e.kun,
      ...(e.p ? { p: e.p } : {}),
      ...(e.hskL ? { hskL: e.hskL } : {}),
      m: e.m,
      d: e.d,
      comps: e.comps,
      builds,
      ...(e.variants ? { variants: e.variants } : {}),
    };
  });

  // Curated top 20 productive root radicals for quick Chineasy-style exploration
  const rootRadicals = [
    '人', '口', '日', '月', '木', '水', '火', '手', '心', '言',
    '金', '女', '目', '山', '田', '糸', '門', '車', '食', '西',
  ].filter((r) => byKanji.has(r));

  const out = {
    version: 1,
    generatedAt: new Date().toISOString(),
    totalKanji: entries.length,
    rootRadicals,
    simpToKanji,
    entries,
  };

  // Sanity assertions
  assert.ok(entries.length >= 2200, `Expected >=2200 atlas entries, got ${entries.length}`);
  const west = entries.find((e) => e.k === '西');
  assert.ok(west && west.builds.length >= 5, `Expected 西 to build >=5 kanji via 覀, got ${west?.builds.length}`);
  const withSharedOn = entries.reduce(
    (sum, e) => sum + e.builds.filter((b) => (b.sharedOn?.length ?? 0) > 0).length,
    0,
  );
  assert.ok(withSharedOn >= 200, `Expected >=200 shared On'yomi edges, got ${withSharedOn}`);

  const json = JSON.stringify(out);
  await writeFile(resolve('public/data/kanji-atlas.json'), json);
  console.log('=== KANJI ATLAS DATASET BUILT ===');
  console.log({
    totalKanji: out.totalKanji,
    westBuilds: west.builds.length,
    sharedOnEdges: withSharedOn,
    sizeKB: +(json.length / 1024).toFixed(1),
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
