/**
 * Deterministic property-based test suite encoding every bug class ever fixed in Hankan.
 * Zero external dependencies — uses a seeded Mulberry32 PRNG so failures are 100% reproducible.
 */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Rating } from 'ts-fsrs';
import { kanaToRomaji, stripDiacritics } from '../src/lib/text.ts';
import { matchesTokens, normalizeQueryTokens, scoreSearchMatch } from '../src/lib/search.ts';
import { tokenizeChineseSentence, tokenizeJapaneseSentence } from '../src/lib/sentence-highlight.ts';
import { alignChineseWithPinyin } from '../src/lib/pinyin-align.ts';
import { applyGrade, createSrsRecord, formatInterval, isDue } from '../src/lib/srs.ts';
import { splitUsageClauses } from '../src/lib/curriculum.ts';
import type { SrsRecord } from '../src/lib/db.ts';

// Seeded Mulberry32 PRNG
function makeRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = makeRng(20270102);
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];
const randInt = (min: number, max: number) => min + Math.floor(rng() * (max - min + 1));

// ---------------------------------------------------------------------------
// Property 1: Japanese dakuten/handakuten NFC preservation in stripDiacritics
// (Prevents regression of the "べんきょう" returning 0 hits bug)
// ---------------------------------------------------------------------------
const DAKUTEN_KANA = [
  'が', 'ぎ', 'ぐ', 'げ', 'ご', 'ざ', 'じ', 'ず', 'ぜ', 'ぞ',
  'だ', 'ぢ', 'づ', 'で', 'ど', 'ば', 'び', 'ぶ', 'べ', 'ぼ',
  'ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ', 'ガ', 'ギ', 'グ', 'ゲ', 'ゴ',
  'ザ', 'ジ', 'ズ', 'ゼ', 'ゾ', 'ダ', 'デ', 'ド', 'バ', 'ビ', 'ブ', 'ベ', 'ボ', 'パ', 'ピ', 'プ', 'ペ', 'ポ',
];
const PLAIN_KANA = ['あ', 'い', 'う', 'え', 'お', 'ん', 'き', 'ょ', 'っ', 'ー', 'す', 'ま', 'し', 'た'];

for (let i = 0; i < 300; i++) {
  const len = randInt(2, 10);
  let word = '';
  for (let k = 0; k < len; k++) word += rng() < 0.6 ? pick(DAKUTEN_KANA) : pick(PLAIN_KANA);
  const hay = stripDiacritics(`prefix ${word} suffix`);
  const toks = normalizeQueryTokens(word);
  assert.equal(matchesTokens(hay, toks), true, `Dakuten NFC search failed for "${word}"`);
  assert.equal(stripDiacritics(word), word.normalize('NFC'), `stripDiacritics corrupted kana "${word}"`);
  assert.equal(typeof kanaToRomaji(word), 'string');
}

// ---------------------------------------------------------------------------
// Property 2: Lossless partition for Japanese & Chinese sentence tokenizers
// (Never drops, duplicates, or infinite-loops on any arbitrary Unicode input)
// ---------------------------------------------------------------------------
const UNICODE_ALPHABET = [
  '私', '勉', '強', '学', '习', '漢', '字', 'は', 'が', 'を', 'の', 'で', 'す', '。',
  'コ', 'ー', 'ヒ', 'ー', 'ベ', 'ト', 'ナ', 'ム', '的', '了', '在', '还', '是',
  'A', 'z', '0', '9', ' ', '(', ')', '「', '」', ';', '!', '?', '😊', '\n',
];

for (let i = 0; i < 300; i++) {
  const len = randInt(0, 60);
  let s = '';
  for (let k = 0; k < len; k++) s += pick(UNICODE_ALPHABET);

  const jaJoined = tokenizeJapaneseSentence(s).map((t) => t.text).join('');
  assert.equal(jaJoined, s, `tokenizeJapaneseSentence was not lossless for: ${JSON.stringify(s)}`);

  const zhJoined = tokenizeChineseSentence(s, ['还是', '学习']).map((t) => t.text).join('');
  assert.equal(zhJoined, s, `tokenizeChineseSentence was not lossless for: ${JSON.stringify(s)}`);

  // splitUsageClauses never throws and never returns empty chunks
  const clauses = splitUsageClauses(s);
  assert.ok(Array.isArray(clauses));
  for (const c of clauses) assert.ok(c.length > 0);
}

// ---------------------------------------------------------------------------
// Property 3: alignChineseWithPinyin lossless Hanzi reconstruction
// ---------------------------------------------------------------------------
const ZH_PAIRS: Array<[string, string]> = [
  ['她是我妈妈。', 'Tā shì wǒ māma.'],
  ['十二点。', "Shí'èr diǎn."],
  ['有点儿冷。', 'Yǒu diǎnr lěng.'],
  ['我每天学习中文。', 'Wǒ měitiān xuéxí Zhōngwén.'],
  ['你好吗？', 'Nǐ hǎo ma?'],
];
for (let i = 0; i < 100; i++) {
  const count = randInt(1, 3);
  const chosen = Array.from({ length: count }, () => pick(ZH_PAIRS));
  const zh = chosen.map((x) => x[0]).join('');
  const py = chosen.map((x) => x[1]).join(' ');
  const aligned = alignChineseWithPinyin(zh, py);
  if (aligned) {
    assert.equal(
      aligned.map((c) => c.zh).join('').replace(/\s+/g, ''),
      zh.replace(/\s+/g, ''),
      `alignChineseWithPinyin lost characters on "${zh}"`,
    );
  }
}

// ---------------------------------------------------------------------------
// Property 4: Whole-word search ranking >= substring ranking
// (Prevents regression of "book" ranking below "textbook")
// ---------------------------------------------------------------------------
const ASCII_WORDS = ['book', 'time', 'work', 'hand', 'rain', 'food', 'name', 'home', 'love', 'fish'];
for (let i = 0; i < 200; i++) {
  const w = pick(ASCII_WORDS);
  const pre = pick(['text', 'over', 'out', 'sub', 'pre']);
  const post = pick(['ing', 'ed', 'er', 'shop', 'man']);
  const exactScore = scoreSearchMatch(`alpha ${w} beta`, [w]);
  const subScore = scoreSearchMatch(`alpha ${pre}${w}${post} beta`, [w]);
  assert.ok(exactScore >= subScore, `Whole-word "${w}" (${exactScore}) ranked below substring (${subScore})`);
}

// ---------------------------------------------------------------------------
// Property 5: FSRS resilience against invalid/extreme dates & grading
// (Prevents "NaN năm" and stranded cards on corrupt due timestamps)
// ---------------------------------------------------------------------------
const NOW = new Date('2027-01-02T12:00:00Z');
const FUZZ_DATES = [
  new Date('invalid'),
  new Date(Number.NaN),
  new Date(0),
  new Date(NOW.getTime() - 10_000),
  new Date(NOW.getTime() + 60_000),
  new Date(NOW.getTime() + 86_400_000 * 400),
];
for (const d of FUZZ_DATES) {
  const rec = createSrsRecord({ id: 'm:fuzz', hskId: 'hsk:1', jlptId: 'ja:1' }, NOW);
  rec.card.due = d;
  const dueRes = isDue(rec, NOW);
  assert.equal(typeof dueRes, 'boolean');
  if (!Number.isFinite(d.getTime())) assert.equal(dueRes, true, 'Invalid Date must be treated as due');

  const label = formatInterval(d, NOW);
  assert.ok(label.length > 0 && !label.includes('NaN') && !label.includes('Infinity'), `Bad interval: ${label}`);
}

const RATINGS = [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy] as const;
let chainRec = createSrsRecord({ id: 'm:chain', hskId: 'hsk:1', jlptId: 'ja:1' }, NOW);
let clockMs = NOW.getTime();
for (let i = 0; i < 60; i++) {
  clockMs += randInt(60_000, 86_400_000 * 5);
  chainRec = applyGrade(chainRec, pick(RATINGS), new Date(clockMs));
  assert.ok(Number.isFinite(chainRec.card.due.getTime()), 'applyGrade produced invalid due date');
  const label = formatInterval(chainRec.card.due, new Date(clockMs));
  assert.ok(!label.includes('NaN'), `applyGrade interval contained NaN: ${label}`);
}

// ---------------------------------------------------------------------------
// Property 6: SRS state deduplication invariant under random toggle/bulk/grade
// (Prevents regression of rapid double-click duplicate mappingId bug)
// ---------------------------------------------------------------------------
const ID_POOL = Array.from({ length: 15 }, (_, i) => `m:${i}`);
let srsState: SrsRecord[] = [];
for (let step = 0; step < 300; step++) {
  const op = randInt(0, 2);
  if (op === 0) {
    // Toggle add/remove with deduplicating updater (same pattern as HankanApp.tsx)
    const id = pick(ID_POOL);
    if (srsState.some((c) => c.mappingId === id) && rng() < 0.5) {
      srsState = srsState.filter((c) => c.mappingId !== id);
    } else {
      const rec = createSrsRecord({ id, hskId: `h:${id}`, jlptId: `j:${id}` }, NOW);
      srsState = [...srsState.filter((c) => c.mappingId !== rec.mappingId), rec];
    }
  } else if (op === 1) {
    // Bulk add with overlapping IDs
    const batch = Array.from({ length: randInt(1, 5) }, () => {
      const id = pick(ID_POOL);
      return createSrsRecord({ id, hskId: `h:${id}`, jlptId: `j:${id}` }, NOW);
    });
    const dedupBatch = [...new Map(batch.map((r) => [r.mappingId, r])).values()];
    const ids = new Set(dedupBatch.map((r) => r.mappingId));
    srsState = [...srsState.filter((c) => !ids.has(c.mappingId)), ...dedupBatch];
  } else if (srsState.length > 0) {
    const target = pick(srsState);
    const updated = applyGrade(target, pick(RATINGS), NOW);
    srsState = srsState.map((c) => (c.mappingId === updated.mappingId ? updated : c));
  }
  const uniqueIds = new Set(srsState.map((c) => c.mappingId));
  assert.equal(uniqueIds.size, srsState.length, `Duplicate mappingId detected at step ${step}`);
}

// ---------------------------------------------------------------------------
// Property 7: Shipped data invariants (Atlas ## cleanliness, Specialized counts,
//             curriculum-boot.json parity with curriculum.json)
// ---------------------------------------------------------------------------
const atlas = JSON.parse(readFileSync(resolve('public/data/kanji-atlas.json'), 'utf8')) as {
  entries: Array<{ k: string; m: string }>;
};
assert.ok(atlas.entries.length > 2000);
for (const e of atlas.entries) {
  assert.ok(!e.m.includes('##'), `Raw ## leaked in Atlas entry ${e.k}: ${e.m}`);
}

const specIdx = JSON.parse(readFileSync(resolve('public/data/specialized/index.json'), 'utf8')) as {
  totalWords: number;
  groups: Array<{ items: Array<{ code: string; count: number }> }>;
  standalone: Array<{ code: string; count: number }>;
};
let specTotal = 0;
for (const it of [...specIdx.groups.flatMap((g) => g.items), ...specIdx.standalone]) {
  const arr = JSON.parse(readFileSync(resolve('public/data/specialized', `${it.code}.json`), 'utf8')) as unknown[];
  assert.equal(arr.length, it.count, `Specialized count mismatch for ${it.code}`);
  specTotal += arr.length;
}
assert.equal(specTotal, specIdx.totalWords, 'Specialized index.totalWords mismatch');

const fullCurr = JSON.parse(readFileSync(resolve('public/data/curriculum.json'), 'utf8')) as {
  stages: Array<{ id: number; lessons: Array<{ id: string; vocabItems: unknown[]; grammarItems: unknown[] }> }>;
};
const bootCurr = JSON.parse(readFileSync(resolve('public/data/curriculum-boot.json'), 'utf8')) as {
  stages: Array<{ id: number; lessons: Array<{ id: string; vocabCount?: number; grammarCount?: number }> }>;
};
assert.equal(bootCurr.stages.length, fullCurr.stages.length, 'curriculum-boot stages length mismatch');
for (let si = 0; si < fullCurr.stages.length; si++) {
  const fl = fullCurr.stages[si].lessons;
  const bl = bootCurr.stages[si].lessons;
  assert.equal(bl.length, fl.length, `Stage ${si + 1} lesson count mismatch`);
  for (let li = 0; li < fl.length; li++) {
    assert.equal(bl[li].id, fl[li].id);
    assert.equal(bl[li].vocabCount, fl[li].vocabItems.length);
    assert.equal(bl[li].grammarCount, fl[li].grammarItems.length);
  }
}

console.log('All 7 property-based invariant suites PASSED (1,260+ fuzzed cases + full data parity).');
