/**
 * Build MochiMochi Japanese vocabulary topics into Hankan's specialized library.
 *
 * Reads:  data/raw/mochi-japanese-materials.json
 * Writes: public/data/specialized/mochi_<slug>.json
 * Updates: public/data/specialized/index.json (prepends/replaces group `mochi_daily`)
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

interface RawWord {
  w: string;
  r: string;
  m: string;
}

interface RawTopicBatch {
  file: string;
  topicSlug: string;
  topicNameVi: string;
  words: RawWord[];
}

interface SpecializedIndex {
  totalWords: number;
  groups: Array<{
    code: string;
    name: string;
    items: Array<{ code: string; name: string; count: number }>;
  }>;
  standalone: Array<{ code: string; name: string; count: number }>;
}

const RAW_PATH = resolve('data/raw/mochi-japanese-materials.json');
const SPEC_DIR = resolve('public/data/specialized');
const INDEX_PATH = join(SPEC_DIR, 'index.json');
const GROUP_CODE = 'mochi_daily';
const GROUP_NAME = 'Đời sống & Giao tiếp Nhật';

function cleanStr(s: string | undefined): string {
  return (s ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
}

function main() {
  const raw = JSON.parse(readFileSync(RAW_PATH, 'utf8')) as RawTopicBatch[];
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new Error(`Invalid or empty ${RAW_PATH}`);
  }

  mkdirSync(SPEC_DIR, { recursive: true });

  // Merge multi-part images by topicSlug while preserving first-seen order
  const merged = new Map<
    string,
    { slug: string; nameVi: string; seenW: Set<string>; words: RawWord[]; files: string[] }
  >();

  for (const entry of raw) {
    const slug = cleanStr(entry.topicSlug).toLowerCase().replace(/[^a-z0-9_]+/g, '_');
    const nameVi = cleanStr(entry.topicNameVi);
    if (!slug || !nameVi) continue;

    let bucket = merged.get(slug);
    if (!bucket) {
      bucket = { slug, nameVi, seenW: new Set(), words: [], files: [] };
      merged.set(slug, bucket);
    }
    bucket.files.push(entry.file);

    for (const item of entry.words ?? []) {
      const w = cleanStr(item.w);
      let r = cleanStr(item.r);
      const m = cleanStr(item.m);
      if (!w || !m) continue;
      if (r === w) r = '';
      const key = w.toLowerCase();
      if (bucket.seenW.has(key)) continue;
      bucket.seenW.add(key);
      bucket.words.push({ w, r, m });
    }
  }

  const groupItems: Array<{ code: string; name: string; count: number }> = [];
  let addedWords = 0;

  for (const bucket of merged.values()) {
    if (bucket.words.length === 0) continue;
    const code = `mochi_${bucket.slug}`;
    writeFileSync(join(SPEC_DIR, `${code}.json`), JSON.stringify(bucket.words), 'utf8');
    groupItems.push({ code, name: bucket.nameVi, count: bucket.words.length });
    addedWords += bucket.words.length;
  }

  const index = JSON.parse(readFileSync(INDEX_PATH, 'utf8')) as SpecializedIndex;
  const existingGroups = index.groups.filter((g) => g.code !== GROUP_CODE);
  const nextGroups = [{ code: GROUP_CODE, name: GROUP_NAME, items: groupItems }, ...existingGroups];

  const totalWords =
    nextGroups.reduce((acc, g) => acc + g.items.reduce((s, it) => s + it.count, 0), 0) +
    index.standalone.reduce((acc, it) => acc + it.count, 0);

  const nextIndex: SpecializedIndex = {
    totalWords,
    groups: nextGroups,
    standalone: index.standalone,
  };
  writeFileSync(INDEX_PATH, JSON.stringify(nextIndex), 'utf8');

  console.log('=== MOCHI SPECIALIZED DATASET BUILT ===');
  console.log({
    sourceImages: raw.length,
    topicsBuilt: groupItems.length,
    mochiWords: addedWords,
    totalSpecializedWords: totalWords,
  });
}

main();
