import type {
  HankanDataset,
  HskLevel,
  HskWord,
  JlptLevel,
  JlptWord,
  KanjiJlptLevel,
  MappingKind,
  VocabMapping,
} from '../types/vocab';
import { kanaToRomaji, stripDiacritics } from './text.ts';

export const HSK_LEVELS: HskLevel[] = ['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6'];
export const JLPT_LEVELS: JlptLevel[] = ['N5', 'N4'];
export const KANJI_JLPT_LEVELS: KanjiJlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];
export const SELECT_CLS =
  'h-8 rounded-lg border border-input bg-background px-2.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export interface SearchIndex {
  hskMap: Map<string, HskWord>;
  jlptMap: Map<string, JlptWord>;
  hskSearch: Map<string, string>;
  jlptSearch: Map<string, string>;
  autoMappingIds: Set<string>;
}

export function buildSearchIndex(dataset: HankanDataset): SearchIndex {
  const hskMap = new Map<string, HskWord>();
  const jlptMap = new Map<string, JlptWord>();
  const hskSearch = new Map<string, string>();
  const jlptSearch = new Map<string, string>();

  for (const h of dataset.hsk) {
    hskMap.set(h.id, h);
    const pNoSpace = stripDiacritics(h.p).replace(/\s+/g, '');
    hskSearch.set(
      h.id,
      [
        h.w,
        h.trad ?? '',
        stripDiacritics(h.p),
        pNoSpace,
        stripDiacritics(h.hv),
        stripDiacritics(h.m),
        stripDiacritics(h.mEn ?? ''),
        h.mJa ?? '',
      ]
        .join(' ')
        .toLowerCase(),
    );
  }

  for (const j of dataset.jlpt) {
    jlptMap.set(j.id, j);
    const romaji = kanaToRomaji(j.r || j.w);
    jlptSearch.set(
      j.id,
      [j.w, j.r, romaji, romaji.replace(/\s+/g, ''), stripDiacritics(j.hv), stripDiacritics(j.m)]
        .join(' ')
        .toLowerCase(),
    );
  }

  return {
    hskMap,
    jlptMap,
    hskSearch,
    jlptSearch,
    autoMappingIds: new Set(dataset.mappings.map((m) => m.id)),
  };
}

export function mergeMappings(
  baseMappings: VocabMapping[],
  customMappings: VocabMapping[],
  hiddenIds: Set<string>,
): VocabMapping[] {
  const merged = new Map<string, VocabMapping>();
  for (const m of baseMappings) {
    if (!hiddenIds.has(m.id)) merged.set(m.id, m);
  }
  for (const m of customMappings) {
    merged.set(m.id, m);
  }
  return [...merged.values()];
}

export function normalizeQueryTokens(query: string): string[] {
  return stripDiacritics(query.trim())
    .split(/\s+/)
    .filter(Boolean);
}

export function matchesTokens(haystack: string, tokens: string[]): boolean {
  for (const t of tokens) {
    if (!haystack.includes(t)) return false;
  }
  return true;
}

export const KIND_META: Record<MappingKind, { label: string; badgeClass: string }> = {
  cognate: {
    label: 'Đồng gốc',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300',
  },
  false_friend: {
    label: '⚠ False Friend',
    badgeClass: 'bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-300',
  },
  semantic: {
    label: 'Cùng nghĩa',
    badgeClass: 'bg-sky-100 text-sky-800 dark:bg-sky-950/80 dark:text-sky-300',
  },
  custom: {
    label: 'Tùy chỉnh',
    badgeClass: 'bg-violet-100 text-violet-800 dark:bg-violet-950/80 dark:text-violet-300',
  },
};
