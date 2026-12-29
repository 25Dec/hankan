const SINGLE_CJK_RE = /^[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]$/;

export function isHanziChar(ch: string): boolean {
  return SINGLE_CJK_RE.test(ch);
}

export function strokeOrderUrl(char: string): string {
  return `https://www.strokeorder.com/chinese/${encodeURIComponent(char)}`;
}

export function kanjiStrokeOrderUrl(char: string): string {
  return `https://jisho.org/search/${encodeURIComponent(char)}%20%23kanji`;
}
