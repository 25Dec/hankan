import type {
  HankanDataset,
  HskLevel,
  HskWord,
  JlptGrammarLevel,
  JlptLevel,
  JlptWord,
  KanjiJlptLevel,
  MappingKind,
  VocabMapping,
} from '../types/vocab';
import { kanaToRomaji, stripDiacritics } from './text.ts';

export const HSK_LEVELS: HskLevel[] = ['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6'];
export const JLPT_LEVELS: JlptLevel[] = ['N5', 'N4', 'N3', 'N2'];
export const JLPT_GRAMMAR_LEVELS: JlptGrammarLevel[] = ['N5', 'N4', 'N3'];
export const KANJI_JLPT_LEVELS: KanjiJlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];
export const SELECT_CLS =
  'hankan-select [@media(pointer:coarse)]:min-h-11 rounded-md border border-input bg-card px-2.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export interface SearchIndex {
  hskMap: Map<string, HskWord>;
  jlptMap: Map<string, JlptWord>;
  hskSearch: Map<string, string>;
  jlptSearch: Map<string, string>;
}

export function hydrateHankanDataset(raw: HankanDataset & { sourcePool?: unknown[] }): HankanDataset {
  const pool = raw.sourcePool;
  if (!Array.isArray(pool)) return raw;
  for (const h of raw.hsk as Array<HskWord & { srcIds?: number[] }>) {
    if (!h.sources && Array.isArray(h.srcIds)) {
      h.sources = h.srcIds.map((id) => pool[id] as HskWord['sources'][number]).filter(Boolean);
    }
  }
  for (const j of raw.jlpt as Array<JlptWord & { srcIds?: number[] }>) {
    if (!j.sources && Array.isArray(j.srcIds)) {
      j.sources = j.srcIds.map((id) => pool[id] as JlptWord['sources'][number]).filter(Boolean);
    }
  }
  return raw;
}

export function buildSearchIndex(dataset: HankanDataset): SearchIndex {
  const hskMap = new Map<string, HskWord>();
  const jlptMap = new Map<string, JlptWord>();

  for (const h of dataset.hsk) hskMap.set(h.id, h);
  for (const j of dataset.jlpt) jlptMap.set(j.id, j);

  // Build search haystacks lazily on first Lookup access to keep initial app startup instant
  let cachedHskSearch: Map<string, string> | null = null;
  let cachedJlptSearch: Map<string, string> | null = null;

  return {
    hskMap,
    jlptMap,
    get hskSearch() {
      if (!cachedHskSearch) {
        cachedHskSearch = new Map<string, string>();
        for (const h of dataset.hsk) {
          const pNoSpace = stripDiacritics(h.p).replace(/\s+/g, '');
          cachedHskSearch.set(
            h.id,
            [
              h.w,
              h.trad ?? '',
              stripDiacritics(h.p),
              pNoSpace,
              stripDiacritics(h.m),
              stripDiacritics(h.mEn ?? ''),
              h.mJa ?? '',
            ]
              .join(' ')
              .toLowerCase(),
          );
        }
      }
      return cachedHskSearch;
    },
    get jlptSearch() {
      if (!cachedJlptSearch) {
        cachedJlptSearch = new Map<string, string>();
        for (const j of dataset.jlpt) {
          const romaji = kanaToRomaji(j.r || j.w);
          cachedJlptSearch.set(
            j.id,
            [j.w, j.r, romaji, romaji.replace(/\s+/g, ''), stripDiacritics(j.m), stripDiacritics(j.mEn ?? '')]
              .join(' ')
              .toLowerCase(),
          );
        }
      }
      return cachedJlptSearch;
    },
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

const REGEX_ESCAPE_RE = /[.*+?^${}()|[\]\\]/g;

// Prioritize whole-word matches (e.g. "book" over "textbook") on already-filtered haystacks
export function scoreSearchMatch(haystack: string, tokens: string[]): number {
  let score = 0;
  for (const t of tokens) {
    const esc = t.replace(REGEX_ESCAPE_RE, '\\$&');
    if (new RegExp(`(?:^|[\\s,;/()·\\-'"!?])${esc}(?:$|[\\s,;/()·\\-'"!?])`).test(haystack)) {
      score += 3;
    } else if (new RegExp(`(?:^|[\\s,;/()·\\-'"!?])${esc}`).test(haystack)) {
      score += 1;
    }
  }
  return score;
}

export const KIND_META: Record<MappingKind, { label: string; badgeClass: string }> = {
  cognate: {
    label: 'Đồng gốc',
    badgeClass: 'border-ok-border bg-ok-soft text-ok',
  },
  false_friend: {
    label: 'Bẫy chữ',
    badgeClass: 'border-warn-border bg-warn-soft text-warn',
  },
  semantic: {
    label: 'Cùng nghĩa',
    badgeClass: 'border-ja-border bg-ja-soft text-ja',
  },
  custom: {
    label: 'Tùy chỉnh',
    badgeClass: 'border-custom-border bg-custom-soft text-custom',
  },
};
