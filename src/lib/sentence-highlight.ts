export type SentenceTokenKind =
  | 'ja_kanji'
  | 'ja_hiragana'
  | 'ja_katakana'
  | 'zh_keyword'
  | 'zh_particle'
  | 'plain';

export interface SentenceToken {
  text: string;
  kind: SentenceTokenKind;
}

const JA_KANJI_RE = /[\u4e00-\u9fff\u3400-\u4dbf々〆ヶ]/;
const JA_HIRAGANA_RE = /[\u3040-\u309f]/;
const JA_KATAKANA_RE = /[\u30a0-\u30ff]/;
const HAS_CJK_RE = /[\u4e00-\u9fff\u3400-\u4dbf]/;
const CJK_RUN_RE = /[\u4e00-\u9fff\u3400-\u4dbf]+/g;

// Unambiguous Chinese grammatical glue (particles, prepositions, aspect/modal markers, conjunctions)
const ZH_FUNCTION_TWO = new Set([
  '因为', '所以', '虽然', '但是', '如果', '不仅', '而且', '或者', '还是', '已经', '正在', '不是', '没有',
]);

const ZH_FUNCTION_ONE = new Set([
  '的', '地', '得', '了', '着', '过', '吗', '呢', '吧', '啊', '呀',
  '把', '被', '比', '在', '给', '从', '往', '跟', '和', '却', '就',
  '才', '都', '也', '还', '很', '不', '没',
]);

// Generic Chinese grammar meta-labels in structure templates (not target keywords)
const ZH_META_LABELS = new Set([
  '主语', '谓语', '宾语', '动词', '名词', '形容词', '副词', '数量', '数量词', '时间', '地点', '人称', '代词', '句子', '结构', '用法',
]);

function pushToken(out: SentenceToken[], text: string, kind: SentenceTokenKind) {
  if (!text) return;
  const last = out[out.length - 1];
  if (last && last.kind === kind) {
    last.text += text;
  } else {
    out.push({ text, kind });
  }
}

export function tokenizeJapaneseSentence(text: string): SentenceToken[] {
  const out: SentenceToken[] = [];

  for (const ch of text) {
    let kind: SentenceTokenKind;
    if (ch === 'ー') {
      const prevKind = out[out.length - 1]?.kind;
      // Keep Katakana/Hiragana prolongation mark attached to the script it extends (e.g. コーヒー)
      kind = prevKind === 'ja_katakana' || prevKind === 'ja_hiragana' ? prevKind : 'ja_katakana';
    } else if (JA_KANJI_RE.test(ch)) {
      kind = 'ja_kanji';
    } else if (JA_HIRAGANA_RE.test(ch)) {
      kind = 'ja_hiragana';
    } else if (JA_KATAKANA_RE.test(ch)) {
      kind = 'ja_katakana';
    } else {
      kind = 'plain';
    }
    pushToken(out, ch, kind);
  }

  return out;
}

export function extractChineseGrammarKeywords(title?: string, structure?: string): string[] {
  const found = new Set<string>();
  for (const src of [title, structure]) {
    if (!src) continue;
    const matches = src.match(CJK_RUN_RE);
    if (!matches) continue;
    for (const run of matches) {
      if (run.length > 6 || ZH_META_LABELS.has(run)) continue;
      found.add(run);
    }
  }
  return [...found].sort((a, b) => b.length - a.length);
}

export function tokenizeChineseSentence(text: string, keywords?: string[]): SentenceToken[] {
  const out: SentenceToken[] = [];
  const cleanKeywords = (keywords ?? [])
    .map((k) => k.trim())
    .filter((k) => k.length > 0 && HAS_CJK_RE.test(k))
    .sort((a, b) => b.length - a.length);

  let i = 0;
  while (i < text.length) {
    // 1. Target grammar/lesson keywords (longest first)
    let matchedKw: string | null = null;
    for (const kw of cleanKeywords) {
      if (text.startsWith(kw, i)) {
        matchedKw = kw;
        break;
      }
    }
    if (matchedKw) {
      pushToken(out, matchedKw, 'zh_keyword');
      i += matchedKw.length;
      continue;
    }

    // 2. Unambiguous 2-char function words
    if (i + 2 <= text.length) {
      const two = text.slice(i, i + 2);
      if (ZH_FUNCTION_TWO.has(two)) {
        pushToken(out, two, 'zh_particle');
        i += 2;
        continue;
      }
    }

    // 3. Unambiguous 1-char grammatical particles
    const ch = text[i];
    if (ZH_FUNCTION_ONE.has(ch)) {
      pushToken(out, ch, 'zh_particle');
    } else {
      pushToken(out, ch, 'plain');
    }
    i += 1;
  }

  return out;
}
