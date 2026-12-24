export interface KanaCell {
  ch: string;
  ro: string;
}

export interface KanaRow {
  label: string;
  cells: Array<KanaCell | null>;
}

function toKatakana(s: string): string {
  return s.replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
}

function row(label: string, pairs: Array<[string, string] | null>): KanaRow {
  return {
    label,
    cells: pairs.map((p) => (p ? { ch: p[0], ro: p[1] } : null)),
  };
}

export const HIRAGANA_GOJUUON: KanaRow[] = [
  row('a', [['あ', 'a'], ['い', 'i'], ['う', 'u'], ['え', 'e'], ['お', 'o']]),
  row('k', [['か', 'ka'], ['き', 'ki'], ['く', 'ku'], ['け', 'ke'], ['こ', 'ko']]),
  row('s', [['さ', 'sa'], ['し', 'shi'], ['す', 'su'], ['せ', 'se'], ['そ', 'so']]),
  row('t', [['た', 'ta'], ['ち', 'chi'], ['つ', 'tsu'], ['て', 'te'], ['と', 'to']]),
  row('n', [['な', 'na'], ['に', 'ni'], ['ぬ', 'nu'], ['ね', 'ne'], ['の', 'no']]),
  row('h', [['は', 'ha'], ['ひ', 'hi'], ['ふ', 'fu'], ['へ', 'he'], ['ほ', 'ho']]),
  row('m', [['ま', 'ma'], ['み', 'mi'], ['む', 'mu'], ['め', 'me'], ['も', 'mo']]),
  row('y', [['や', 'ya'], null, ['ゆ', 'yu'], null, ['よ', 'yo']]),
  row('r', [['ら', 'ra'], ['り', 'ri'], ['る', 'ru'], ['れ', 're'], ['ろ', 'ro']]),
  row('w', [['わ', 'wa'], null, null, null, ['を', 'wo']]),
  row('n', [['ん', 'n'], null, null, null, null]),
];

export const HIRAGANA_DAKUON: KanaRow[] = [
  row('g', [['が', 'ga'], ['ぎ', 'gi'], ['ぐ', 'gu'], ['げ', 'ge'], ['ご', 'go']]),
  row('z', [['ざ', 'za'], ['じ', 'ji'], ['ず', 'zu'], ['ぜ', 'ze'], ['ぞ', 'zo']]),
  row('d', [['だ', 'da'], ['ぢ', 'ji'], ['づ', 'zu'], ['で', 'de'], ['ど', 'do']]),
  row('b', [['ば', 'ba'], ['び', 'bi'], ['ぶ', 'bu'], ['べ', 'be'], ['ぼ', 'bo']]),
  row('p', [['ぱ', 'pa'], ['ぴ', 'pi'], ['ぷ', 'pu'], ['ぺ', 'pe'], ['ぽ', 'po']]),
];

export const HIRAGANA_YOUON: KanaRow[] = [
  row('ky', [['きゃ', 'kya'], ['きゅ', 'kyu'], ['きょ', 'kyo']]),
  row('sh', [['しゃ', 'sha'], ['しゅ', 'shu'], ['しょ', 'sho']]),
  row('ch', [['ちゃ', 'cha'], ['ちゅ', 'chu'], ['ちょ', 'cho']]),
  row('ny', [['にゃ', 'nya'], ['にゅ', 'nyu'], ['にょ', 'nyo']]),
  row('hy', [['ひゃ', 'hya'], ['ひゅ', 'hyu'], ['ひょ', 'hyo']]),
  row('my', [['みゃ', 'mya'], ['みゅ', 'myu'], ['みょ', 'myo']]),
  row('ry', [['りゃ', 'rya'], ['りゅ', 'ryu'], ['りょ', 'ryo']]),
  row('gy', [['ぎゃ', 'gya'], ['ぎゅ', 'gyu'], ['ぎょ', 'gyo']]),
  row('j', [['じゃ', 'ja'], ['じゅ', 'ju'], ['じょ', 'jo']]),
  row('by', [['びゃ', 'bya'], ['びゅ', 'byu'], ['びょ', 'byo']]),
  row('py', [['ぴゃ', 'pya'], ['ぴゅ', 'pyu'], ['ぴょ', 'pyo']]),
];

function convertRowsToKatakana(rows: KanaRow[]): KanaRow[] {
  return rows.map((r) => ({
    label: r.label,
    cells: r.cells.map((c) => (c ? { ch: toKatakana(c.ch), ro: c.ro } : null)),
  }));
}

export const KATAKANA_GOJUUON = convertRowsToKatakana(HIRAGANA_GOJUUON);
export const KATAKANA_DAKUON = convertRowsToKatakana(HIRAGANA_DAKUON);
export const KATAKANA_YOUON = convertRowsToKatakana(HIRAGANA_YOUON);
