export interface AlignedPinyinChunk {
  zh: string;
  p: string;
  start: number;
  end: number;
}

const HANZI_CHAR_RE = /[\u4e00-\u9fff\u3400-\u4dbf]/;
const OPEN_PUNCT_RE = /[“‘《（『「【(\[]/;
const CLOSE_PUNCT_RE = /[。！？，、；：”’》）』」】….,!?;:)\]]/;

// Canonical Mandarin Pinyin syllables (ü normalized to v) for exact word-level syllable counting
const PINYIN_SYLLABLES = new Set(
  (
    'a ai an ang ao ba bai ban bang bao bei ben beng bi bian biao bie bin bing bo bu ' +
    'ca cai can cang cao ce cen ceng cha chai chan chang chao che chen cheng chi chong chou chu chua chuai chuan chuang chui chun chuo ci cong cou cu cuan cui cun cuo ' +
    'da dai dan dang dao de dei den deng di dia dian diao die ding diu dong dou du duan dui dun duo ' +
    'e ei en eng er fa fan fang fei fen feng fo fou fu ' +
    'ga gai gan gang gao ge gei gen geng gong gou gu gua guai guan guang gui gun guo ' +
    'ha hai han hang hao he hei hen heng hm hng hong hou hu hua huai huan huang hui hun huo ' +
    'ji jia jian jiang jiao jie jin jing jiong jiu ju juan jue jun ' +
    'ka kai kan kang kao ke kei ken keng kong kou ku kua kuai kuan kuang kui kun kuo ' +
    'la lai lan lang lao le lei leng li lia lian liang liao lie lin ling liu lo long lou lu luan lue lun luo lv lve ' +
    'm ma mai man mang mao me mei men meng mi mian miao mie min ming miu mo mou mu ' +
    'n na nai nan nang nao ne nei nen neng ng ni nian niang niao nie nin ning niu nong nou nu nuan nue nun nuo nv nve ' +
    'o ou pa pai pan pang pao pei pen peng pi pian piao pie pin ping po pou pu ' +
    'qi qia qian qiang qiao qie qin qing qiong qiu qu quan que qun ' +
    'ran rang rao re ren reng ri rong rou ru rua ruan rui run ruo ' +
    'sa sai san sang sao se sen seng sha shai shan shang shao she shei shen sheng shi shou shu shua shuai shuan shuang shui shun shuo si song sou su suan sui sun suo ' +
    'ta tai tan tang tao te tei teng ti tian tiao tie ting tong tou tu tuan tui tun tuo ' +
    'wa wai wan wang wei wen weng wo wu ' +
    'xi xia xian xiang xiao xie xin xing xiong xiu xu xuan xue xun ' +
    'ya yan yang yao ye yi yin ying yo yong you yu yuan yue yun ' +
    'za zai zan zang zao ze zei zen zeng zha zhai zhan zhang zhao zhe zhei zhen zheng zhi zhong zhou zhu zhua zhuai zhuan zhuang zhui zhun zhuo zi zong zou zu zuan zui zun zuo'
  ).split(' '),
);

function normalizePinyinPart(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[ǖǘǚǜü]/g, 'v')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function dpSyllableCount(clean: string): number {
  const n = clean.length;
  if (n === 0) return 0;
  const dp = new Int16Array(n + 1).fill(-1);
  dp[0] = 0;
  for (let i = 0; i < n; i++) {
    if (dp[i] < 0) continue;
    for (let len = 1; len <= 6 && i + len <= n; len++) {
      if (PINYIN_SYLLABLES.has(clean.slice(i, i + len))) {
        const next = dp[i] + 1;
        if (dp[i + len] < 0 || next < dp[i + len]) dp[i + len] = next;
      }
    }
  }
  return dp[n];
}

function analyzePinyinWord(word: string): { baseCount: number; maybeErhua: boolean } {
  const norm = normalizePinyinPart(word);
  let baseCount = 0;
  let maybeErhua = false;

  for (const seg of norm.split(/['’-]/)) {
    const clean = seg.replace(/[^a-zv]/g, '');
    if (!clean) continue;
    const direct = dpSyllableCount(clean);
    if (direct > 0) {
      baseCount += direct;
      continue;
    }
    // Check erhua suffix (e.g. dianr, nar, zher, yidianr) where trailing 'r' maps to 儿
    if (clean.length > 2 && clean.endsWith('r')) {
      const withoutR = dpSyllableCount(clean.slice(0, -1));
      if (withoutR > 0) {
        baseCount += withoutR;
        maybeErhua = true;
        continue;
      }
    }
    // Unparseable non-Pinyin token (e.g. English name "Jenny") -> abort exact alignment
    return { baseCount: -1, maybeErhua: false };
  }

  return { baseCount, maybeErhua };
}

/**
 * Aligns a Chinese sentence with its space-separated Pinyin string by word chunks.
 * Returns null if syllable counts cannot be matched 100% cleanly (e.g. Arabic phone numbers or English names),
 * allowing the UI to gracefully fall back to the standard 2-line display without ever misaligning a character.
 */
export function alignChineseWithPinyin(zh: string, pinyin?: string): AlignedPinyinChunk[] | null {
  if (!zh || !pinyin) return null;
  const pWords = pinyin.trim().split(/\s+/).filter(Boolean);
  if (pWords.length === 0) return null;

  const chunks: AlignedPinyinChunk[] = [];
  let zi = 0;
  const zLen = zh.length;

  for (let pi = 0; pi < pWords.length; pi++) {
    const pw = pWords[pi];

    // Skip spaces in zh between chunks
    while (zi < zLen && /\s/.test(zh[zi])) zi++;
    const chunkStart = zi;

    // Direct literal match for Latin/alphanumeric tokens appearing in both zh & p (e.g. APP, MP3, Jenny)
    const pCore = pw.replace(/^[“‘《（『「【(\[]+|[。！？，、；：”’》）』」】….,!?;:)\]]+$/g, '');
    if (pCore && /^[A-Za-z0-9]+$/.test(pCore)) {
      let tmp = zi;
      while (tmp < zLen && OPEN_PUNCT_RE.test(zh[tmp])) tmp++;
      if (zh.slice(tmp, tmp + pCore.length).toLowerCase() === pCore.toLowerCase()) {
        zi = tmp + pCore.length;
        while (zi < zLen && CLOSE_PUNCT_RE.test(zh[zi])) zi++;
        chunks.push({ zh: zh.slice(chunkStart, zi), p: pw, start: chunkStart, end: zi });
        continue;
      }
    }

    const { baseCount, maybeErhua } = analyzePinyinWord(pw);
    if (baseCount < 0) return null;

    // Standalone punctuation token in Pinyin (e.g. "—" or "?") -> attach to previous chunk if any
    if (baseCount === 0) {
      if (chunks.length > 0) {
        chunks[chunks.length - 1].p = `${chunks[chunks.length - 1].p} ${pw}`;
      }
      continue;
    }

    // Attach any leading opening punctuation
    while (zi < zLen && OPEN_PUNCT_RE.test(zh[zi])) zi++;

    let consumed = 0;
    while (zi < zLen && consumed < baseCount) {
      if (HANZI_CHAR_RE.test(zh[zi])) {
        consumed++;
        zi++;
      } else if (/[\s\-()（）]/.test(zh[zi])) {
        zi++;
      } else {
        // Unexpected non-Hanzi (digit/Latin) mid-word -> abort to safe 2-line fallback
        return null;
      }
    }
    if (consumed !== baseCount) return null;

    // Consume erhua 儿 if indicated by trailing 'r'
    if (maybeErhua && zi < zLen && zh[zi] === '儿') {
      zi++;
    }

    // Attach trailing closing/clause punctuation (e.g. 妈妈。 / 四十六岁。)
    while (zi < zLen && CLOSE_PUNCT_RE.test(zh[zi])) zi++;

    chunks.push({
      zh: zh.slice(chunkStart, zi),
      p: pw,
      start: chunkStart,
      end: zi,
    });
  }

  // Skip trailing whitespace and verify zero leftover Hanzi
  while (zi < zLen && /\s/.test(zh[zi])) zi++;
  if (zi !== zLen) return null;

  return chunks.length > 0 ? chunks : null;
}
