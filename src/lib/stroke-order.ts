import type { StrokeOrderDataset } from '../types/vocab';

let strokeOrderCache: Promise<StrokeOrderDataset> | null = null;

export function loadStrokeOrderData(): Promise<StrokeOrderDataset> {
  if (!strokeOrderCache) {
    strokeOrderCache = fetch('/data/stroke-order.json')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Không tải được dữ liệu thứ tự nét (HTTP ${res.status})`);
        }
        return res.json() as Promise<StrokeOrderDataset>;
      })
      .catch((err) => {
        strokeOrderCache = null;
        throw err;
      });
  }
  return strokeOrderCache;
}

const CJK_CHAR_RE = /[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g;

export function extractHanziChars(word: string): string[] {
  const matches = word.match(CJK_CHAR_RE);
  if (!matches) return [];
  return Array.from(new Set(matches));
}
