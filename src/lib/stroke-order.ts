const CJK_CHAR_RE = /[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g;
const SINGLE_CJK_RE = /^[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]$/;

export function extractHanziChars(word: string): string[] {
  const matches = word.match(CJK_CHAR_RE);
  if (!matches) return [];
  return Array.from(new Set(matches));
}

export function isHanziChar(ch: string): boolean {
  return SINGLE_CJK_RE.test(ch);
}

export function strokeOrderUrl(char: string): string {
  return `https://www.strokeorder.com/chinese/${encodeURIComponent(char)}`;
}
