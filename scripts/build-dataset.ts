import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import {
  AUDIT_VOCAB_DENYLIST,
  BAD_EXAMPLE_SUBSTRING_GUARDS,
  BAD_HSK_EXAMPLE_RE,
  CURATED_SEMANTIC_PAIRS,
  GRAMMAR_MAPPING_PATCHES,
  GRAMMAR_MAPPING_REMOVALS,
  GRAMMAR_TARGET_FIXES,
  HANVIET_CHAR_DEFAULT,
  HANVIET_POLYPHONE,
  HANVIET_TRAD_OVERRIDE,
  HANVIET_WORD_OVERRIDES,
  HSK_WORD_FIXES,
  VOCAB_MAPPING_NOTES,
  VOCAB_MAPPING_SCORE_OVERRIDES,
  type HskWordFix,
} from './audit-overrides.ts';
import {
  N2_VOCAB_ANCHOR_PLANS,
  N3_COGNATE_NUANCE_NOTES,
  N3_COGNATE_VI_SYNONYMS,
  N3_FALSE_FRIEND_NOTES,
  N3_VOCAB_ANCHOR_PLANS,
} from './n3-vocab-mappings.ts';

function loadScriptJson<T>(name: string): T {
  return JSON.parse(readFileSync(resolve('scripts/data', name), 'utf8')) as T;
}

const {
  COURSERA_RESTORED_OCCURRENCES,
  HSK_MULTI_OCC_WORD_FIXES,
  LESSON_SENSE_OVERRIDES,
} = loadScriptJson<{
  COURSERA_RESTORED_OCCURRENCES: Array<{
    w: string;
    targetLessonId: string;
    hskLevel: HskLevel;
    courseSlug: 'hsk-1' | 'hsk-2' | 'hsk-3' | 'hsk-3-part2' | 'hsk-4' | 'chinese-for-hsk5' | 'chinese-for-hsk-6';
    courseName: string;
    moduleIndex: number;
    moduleTitle: string;
    lessonIndex: number;
    lessonTitle: string;
    itemId: string;
    itemUrl: string;
    p: string;
    m: string;
    mEn?: string;
    reason: string;
  }>;
  HSK_MULTI_OCC_WORD_FIXES: Record<string, HskWordFix>;
  LESSON_SENSE_OVERRIDES: Record<string, { p?: string; m?: string; mEn?: string }>;
}>('hsk-occurrence-overrides.json');

const { HANZII_LINE_PATCHES, HANZII_META_PATCHES } = loadScriptJson<{
  HANZII_LINE_PATCHES: Array<{ id: string; lineIndex: number; before: string; fix: string }>;
  HANZII_META_PATCHES: Array<{ id: string; field: 't' | 'kw' | 'use'; before: string; fix: string }>;
}>('hanzii-grammar-overrides.json');

const {
  DM_LESSON_TITLES,
  DM_SLIDE_PATCHES,
  DM_TO_SUKI_ENRICHMENT,
  DM_VI_TRANSLATIONS,
  N3_GRAMMAR_MAPPINGS,
  SUKI_EXTRA_GROUPS,
} = loadScriptJson<{
  DM_LESSON_TITLES: Record<string, string>;
  DM_SLIDE_PATCHES: Record<string, { t?: string; syn?: string; exJa?: string; exVi?: string; noteAppend?: string }>;
  DM_TO_SUKI_ENRICHMENT: Record<string, string[]>;
  DM_VI_TRANSLATIONS: Record<string, string>;
  N3_GRAMMAR_MAPPINGS: Array<{ hskGrammarId: string; n3Ref: string; kind: 'equivalent' | 'partial' | 'contrast'; score: number; note?: string }>;
  SUKI_EXTRA_GROUPS: Array<{ slug: string; ch: number; lesson: string; title: string; keys: string[] }>;
}>('n3-grammar-data.json');

type HskLevel = 'HSK 1' | 'HSK 2' | 'HSK 3' | 'HSK 4' | 'HSK 5' | 'HSK 6';
type MinnaJlptLevel = 'N5' | 'N4';
type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2';
type JlptGrammarLevel = 'N5' | 'N4' | 'N3' | 'N2';
type MappingStatus = 'mapped' | 'unmapped';
type UnmappedReason = 'outside_n5_n4_scope' | 'no_n5_n4_equivalent';
type MappingKind = 'cognate' | 'false_friend' | 'semantic' | 'custom';
type MappingReason = 'hanzi_exact' | 'hanzi_norm' | 'm_ja' | 'vi_gloss' | 'semantic_llm' | 'user';
type GrammarMappingKind = 'equivalent' | 'partial' | 'contrast';
type CurriculumStageId = 1 | 2 | 3 | 4 | 5 | 6;

interface CourseraSourceRef {
  courseSlug: 'hsk-1' | 'hsk-2' | 'hsk-3' | 'hsk-3-part2' | 'hsk-4' | 'chinese-for-hsk5' | 'chinese-for-hsk-6';
  courseName: string;
  hskLevel: HskLevel;
  moduleIndex: number;
  moduleTitle: string;
  lessonIndex: number;
  lessonTitle: string;
  itemId: string;
  itemUrl: string;
  extractionMethod: 'transcript' | 'reading' | 'syllabus' | 'video_slides';
}

interface SlideGrammarExample {
  zh: string;
  p: string;
  en?: string;
  vi?: string;
}

interface SlideDialogueLine {
  speaker: string;
  zh: string;
  p: string;
  en?: string;
  vi?: string;
}

interface SlideDialogue {
  title: string;
  timeLabel?: string;
  lines: SlideDialogueLine[];
}

interface RawSlideKnowledge {
  courseSlug: CourseraSourceRef['courseSlug'];
  hskLevel: HskLevel;
  moduleIndex: number;
  moduleTitle: string;
  itemId: string;
  lessonTitle: string;
  itemUrl: string;
  durationSec?: number;
  extractedFromSlides: boolean;
  vocabFromSlides?: Array<{ w: string; p: string; mEn?: string; mVi?: string }>;
  grammarFromSlides?: Array<{
    t: string;
    structure?: string;
    useVi?: string;
    examples?: SlideGrammarExample[];
    timeLabel?: string;
  }>;
  dialoguesFromSlides?: SlideDialogue[];
}

interface YouTubeSourceRef {
  playlistId:
    | 'PLbBhikLbVlB0GaIO_rfgGtkTqSS70lS_k'
    | 'PLbBhikLbVlB3B1O2UU8Fn_cBIbBddxSa5'
    | 'PLbBhikLbVlB39YYHU_4J41fd4ZqtugdJn'
    | 'local-n3-dung-mori'
    | 'local-n3-suki-part1'
    | 'udemy-n3-vocab'
    | 'udemy-n2-vocab';
  playlistTitle: string;
  jlptLevel: JlptGrammarLevel;
  kind: 'vocab' | 'grammar';
  videoIndex: number;
  videoId: string;
  videoTitle: string;
  videoUrl: string;
  minnaLesson?: number;
  channel?: string;
  timestamp?: string;
  extractionMethod: 'transcript' | 'captions+normalized' | 'description' | 'video_frames' | 'pdf_textbook';
}

interface RawCourseraData {
  extractedAt: string;
  courses: Array<{
    courseSlug: CourseraSourceRef['courseSlug'];
    courseName: string;
    hskLevel: HskLevel;
    moduleCount: number;
    itemCount: number;
  }>;
  vocab: Array<{
    tempId: string;
    w: string;
    trad?: string;
    p: string;
    hv?: string;
    m: string;
    mEn?: string;
    pos?: string;
    example?: string;
    source: CourseraSourceRef;
  }>;
  grammar: Array<{
    tempId: string;
    t: string;
    structure?: string;
    use: string;
    examples: string[];
    notes?: string;
    source: CourseraSourceRef;
  }>;
}

interface RawYouTubeSlideLesson {
  jlptLevel: JlptLevel;
  minnaLesson: number;
  studyOrder: Array<'vocab' | 'grammar'>;
  extractedFromVideoFrames: boolean;
  sources: {
    vocab: Omit<YouTubeSourceRef, 'jlptLevel' | 'kind' | 'minnaLesson' | 'extractionMethod'>;
    grammar: Omit<YouTubeSourceRef, 'jlptLevel' | 'kind' | 'minnaLesson' | 'extractionMethod'>;
  };
  vocab: Array<{ n?: number; w: string; r: string; m: string; ex?: string; exVi?: string; note?: string }>;
  grammar: Array<{ n?: number; t: string; syn: string; ex: string; note?: string }>;
}

interface RawYouTubeData {
  extractedAt: string;
  playlists: Array<{
    playlistId: string;
    playlistTitle: string;
    kind: 'vocab' | 'grammar';
    jlptLevel: JlptLevel;
    rangeStart: number;
    rangeEnd: number;
    videoCount: number;
  }>;
  vocab: Array<{
    tempId: string;
    w: string;
    r: string;
    hv?: string;
    m: string;
    source: YouTubeSourceRef;
  }>;
  grammar: Array<{
    tempId: string;
    t: string;
    syn: string;
    ex: string;
    note?: string;
    source: YouTubeSourceRef;
  }>;
}

interface RawHanziiWord {
  w?: string;
  p?: string;
  m?: string;
  m_ja?: string;
  level?: string;
}

interface KanjiEntry {
  k: string;
  l: string;
  hv: string;
  kun: string;
  on: string;
  st: number;
  d: string;
}

interface OpenCCJson {
  dicts: Record<string, Record<string, string | string[]>>;
}

interface HskWord {
  id: string;
  w: string;
  trad?: string;
  p: string;
  hv: string;
  m: string;
  mEn?: string;
  mJa?: string;
  level: HskLevel;
  example?: string;
  mappingStatus: MappingStatus;
  unmappedReason?: UnmappedReason;
  sources: CourseraSourceRef[];
}

interface JlptWord {
  id: string;
  w: string;
  r: string;
  hv: string;
  m: string;
  mEn?: string;
  level: JlptLevel;
  sources: YouTubeSourceRef[];
}

interface VocabMapping {
  id: string;
  hskId: string;
  jlptId: string;
  kind: MappingKind;
  reason: MappingReason;
  score: number;
  note?: string;
}

interface GrammarEntry {
  id: string;
  l: JlptGrammarLevel;
  t: string;
  syn: string;
  ex: string;
  note?: string;
  sources: YouTubeSourceRef[];
}

interface HskGrammarEntry {
  id: string;
  l: HskLevel;
  t: string;
  kw?: string;
  use?: string;
  c: string[];
  examples?: SlideGrammarExample[];
  timeLabel?: string;
  extractedFromSlides?: boolean;
  mappingStatus: MappingStatus;
  unmappedReason?: UnmappedReason;
  sources: CourseraSourceRef[];
}

interface GrammarMapping {
  id: string;
  hskGrammarId: string;
  jlptGrammarId: string;
  kind: GrammarMappingKind;
  score: number;
  note?: string;
}

interface HankanDataset {
  version: 3;
  generatedAt: string;
  stats: {
    hskCount: number;
    jlptCount: number;
    mappingCount: number;
    mappedHskCount: number;
    unmappedHskCount: number;
    mappedJlptCount: number;
    byKind: Record<'cognate' | 'false_friend' | 'semantic', number>;
    hskGrammarCount: number;
    jlptGrammarCount: number;
    grammarMappingCount: number;
    mappedHskGrammarCount: number;
    unmappedHskGrammarCount: number;
  };
  hsk: HskWord[];
  jlpt: JlptWord[];
  mappings: VocabMapping[];
  grammarMappings: GrammarMapping[];
}

interface CurriculumHanziCard {
  simp: string;
  trad: string;
  jp: string;
  hv: string;
  on?: string;
  kun?: string;
  meaning?: string;
}

interface CurriculumVocabItem {
  hskId: string;
  mappingIds: string[];
  mappingStatus: MappingStatus;
  lessonP?: string;
  lessonM?: string;
  lessonMEn?: string;
}

interface CurriculumGrammarItem {
  hskGrammarId: string;
  grammarMappingIds: string[];
  mappingStatus: MappingStatus;
}

interface CurriculumLesson {
  id: string;
  stage: CurriculumStageId;
  hskLevel: HskLevel;
  title: string;
  subtitle: string;
  source: CourseraSourceRef;
  extractedFromSlides?: boolean;
  leadChars: string[];
  vocabItems: CurriculumVocabItem[];
  grammarItems: CurriculumGrammarItem[];
  hanzi: CurriculumHanziCard[];
  slideDialogues?: SlideDialogue[];
}

interface CurriculumStage {
  id: CurriculumStageId;
  title: string;
  subtitle: string;
  hskLevel: HskLevel;
  courseSlugs: string[];
  lessons: CurriculumLesson[];
}

interface JlptPathAnchor {
  minnaLesson: number;
  jlptLevel: MinnaJlptLevel;
  afterHskLessonId: string;
  sharedVocab: number;
  sharedGrammar: number;
  samplePairs: string[];
}

interface N3VocabPathAnchor {
  id: string;
  lesson: number;
  jlptLevel?: 'N3' | 'N2';
  titleJa: string;
  titleEn: string;
  afterHskLessonId: string;
  vocabCount: number;
  mappedHskCount: number;
}

interface N3PathAnchor {
  id: string;
  ch: number;
  lesson: string;
  title: string;
  afterHskLessonId: string;
  grammarIds: string[];
  sharedGrammar: number;
  sourceLabel: string;
}

interface CurriculumDataset {
  version: 2;
  generatedAt: string;
  totalLessons: number;
  totalVocabItems: number;
  totalMappedVocab: number;
  totalUnmappedVocab: number;
  totalGrammarItems: number;
  totalMappedGrammar: number;
  totalUnmappedGrammar: number;
  stages: CurriculumStage[];
  jlptAnchors: JlptPathAnchor[];
  n3VocabAnchors: N3VocabPathAnchor[];
  n3Anchors: N3PathAnchor[];
}

const RAW_DIR = resolve('data/raw');
const OUT_DIR = resolve('public/data');

const HSK_ORDER: Record<HskLevel, number> = {
  'HSK 1': 1, 'HSK 2': 2, 'HSK 3': 3, 'HSK 4': 4, 'HSK 5': 5, 'HSK 6': 6,
};
const COURSE_ORDER: Record<CourseraSourceRef['courseSlug'], number> = {
  'hsk-1': 1,
  'hsk-2': 2,
  'hsk-3': 3,
  'hsk-3-part2': 4,
  'hsk-4': 5,
  'chinese-for-hsk5': 6,
  'chinese-for-hsk-6': 7,
};
const JLPT_ORDER: Record<JlptLevel, number> = { N5: 1, N4: 2, N3: 3, N2: 4 };
const CJK_RE = /[\u3400-\u9fff\uf900-\ufaff]/;

const SHINJITAI_TO_TRAD: Record<string, string> = {
  亜: '亞', 悪: '惡', 圧: '壓', 囲: '圍', 医: '醫', 為: '爲', 壱: '壹', 隠: '隱',
  栄: '榮', 営: '營', 衛: '衞', 駅: '驛', 閲: '閱', 円: '圓', 塩: '鹽', 縁: '緣', 艶: '艷',
  応: '應', 欧: '歐', 殴: '毆', 桜: '櫻', 奥: '奧', 横: '橫', 温: '溫', 穏: '穩', 仮: '假',
  価: '價', 画: '畫', 会: '會', 壊: '壞', 懐: '懷', 絵: '繪', 拡: '擴', 殻: '殼',
  覚: '覺', 学: '學', 岳: '嶽', 楽: '樂', 渇: '渴', 缶: '罐', 巻: '卷', 陥: '陷',
  勧: '勸', 寛: '寬', 関: '關', 歓: '歡', 観: '觀', 気: '氣', 既: '旣',
  帰: '歸', 亀: '龜', 偽: '僞', 戯: '戲', 犠: '犧', 旧: '舊', 拠: '據', 挙: '舉', 虚: '虛',
  峡: '峽', 挟: '挾', 狭: '狹', 郷: '鄕', 暁: '曉', 区: '區',
  駆: '驅', 勲: '勳', 薫: '薰', 径: '徑', 茎: '莖', 恵: '惠', 掲: '揭', 渓: '溪', 経: '經',
  蛍: '螢', 軽: '輕', 継: '繼', 鶏: '雞', 芸: '藝', 撃: '擊', 欠: '缺', 県: '縣',
  倹: '儉', 剣: '劍', 険: '險', 圏: '圈', 検: '檢', 権: '權', 献: '獻', 顕: '顯',
  験: '驗', 厳: '嚴', 効: '效', 広: '廣', 恒: '恆', 鉱: '礦', 号: '號', 国: '國', 黒: '黑',
  砕: '碎', 済: '濟', 斎: '齋', 剤: '劑', 雑: '雜', 参: '參', 惨: '慘',
  桟: '棧', 蚕: '蠶', 賛: '贊', 残: '殘', 糸: '絲', 歯: '齒', 児: '兒',
  辞: '辭', 湿: '濕', 実: '實', 写: '寫', 釈: '釋', 寿: '壽',
  収: '收', 従: '從', 渋: '澁', 獣: '獸', 縦: '縱', 粛: '肅', 処: '處',
  叙: '敘', 将: '將', 称: '稱', 焼: '燒', 奨: '獎',
  条: '條', 状: '狀', 乗: '乘', 浄: '淨', 剰: '剩', 畳: '疊', 壌: '壤', 嬢: '孃', 譲: '讓',
  醸: '釀', 嘱: '囑', 触: '觸', 寝: '寢', 慎: '愼', 晋: '晉', 真: '眞', 尽: '盡',
  図: '圖', 粋: '粹', 酔: '醉', 穂: '穗', 随: '隨', 髄: '髓', 枢: '樞', 数: '數', 瀬: '瀨',
  声: '聲', 斉: '齊', 静: '靜', 窃: '竊', 摂: '攝', 専: '專', 浅: '淺', 戦: '戰',
  践: '踐', 銭: '錢', 潜: '潛', 繊: '纖', 禅: '禪', 双: '雙', 壮: '壯', 争: '爭',
  荘: '莊', 捜: '搜', 挿: '插', 巣: '巢', 曽: '曾', 痩: '瘦', 装: '裝',
  総: '總', 騒: '騷', 増: '增', 蔵: '藏', 臓: '臟', 属: '屬',
  続: '續', 堕: '墮', 対: '對', 体: '體', 帯: '帶', 滞: '滯', 台: '臺', 滝: '瀧', 択: '擇',
  沢: '澤', 単: '單', 担: '擔', 胆: '膽', 団: '團', 弾: '彈', 断: '斷', 痴: '癡', 遅: '遲',
  昼: '晝', 虫: '蟲', 鋳: '鑄', 庁: '廳', 聴: '聽', 勅: '敕',
  逓: '遞', 鉄: '鐵', 転: '轉', 点: '點', 伝: '傳', 党: '黨', 盗: '盜',
  灯: '燈', 当: '當', 闘: '鬪', 徳: '德', 独: '獨', 読: '讀', 届: '屆',
  弐: '貳', 悩: '惱', 脳: '腦', 覇: '霸', 拝: '拜', 廃: '廢', 売: '賣', 麦: '麥',
  発: '發', 髪: '髮', 抜: '拔', 晩: '晚', 蛮: '蠻', 秘: '祕',
  浜: '濱', 払: '拂', 仏: '佛', 辺: '邊', 変: '變', 弁: '辨', 歩: '步',
  宝: '寶', 豊: '豐', 没: '沒', 毎: '每', 万: '萬', 満: '滿',
  麺: '麵', 黙: '默', 訳: '譯', 薬: '藥', 与: '與', 予: '豫', 余: '餘',
  誉: '譽', 揺: '搖', 様: '樣', 謡: '謠', 来: '來', 頼: '賴', 乱: '亂', 覧: '覽',
  竜: '龍', 両: '兩', 猟: '獵', 緑: '綠', 涙: '淚', 塁: '壘',
  礼: '禮', 励: '勵', 霊: '靈', 齢: '齡', 暦: '曆', 歴: '歷', 恋: '戀',
  錬: '鍊', 炉: '爐', 労: '勞', 録: '錄', 湾: '灣', 歳: '歲', 産: '產', 舗: '鋪',
  窓: '窗', 縄: '繩', 証: '證', 隣: '鄰', 隷: '隸', 顔: '顏', 弥: '彌', 島: '島',
};

const VARIANT_UNIFY: Record<string, string> = {
  臺: '台', 裏: '裡', 爲: '為', 眞: '真', 衞: '衛', 溫: '温', 黃: '黄', 黑: '黒',
  靑: '青', 戶: '戸', 步: '歩', 歷: '歴', 曆: '暦', 錄: '録', 綠: '緑', 緣: '縁',
  內: '内', 群: '羣', 峰: '峯', 略: '畧', 瓣: '辨', 辯: '辨', 麪: '麵', 煙: '烟',
  線: '綫', 匯: '滙', 啓: '啟', 敎: '教', 敍: '敘', 硏: '研', 稅: '税', 說: '説',
  閱: '閲', 脫: '脱', 銳: '鋭', 增: '増', 巢: '巣', 狀: '状', 廣: '広', 擴: '拡',
  礦: '鉱', 鑛: '鉱', 鐵: '鉄', 漢: '漢', 歎: '嘆', 効: '效', 彥: '彦', 産: '產',
  窗: '窓', 饑: '飢', 鑒: '鑑', 劃: '畫', 嶋: '島', 彊: '強', 徵: '徴', 戾: '戻',
  僞: '偽', 愼: '慎', 慘: '惨', 惱: '悩', 惠: '恵', 懷: '懐', 戀: '恋', 戲: '戯',
  戰: '戦', 拂: '払', 拜: '拝', 拔: '抜', 擇: '択', 擔: '担', 據: '拠', 舉: '挙',
  挾: '挟', 插: '挿', 搜: '捜', 揭: '掲', 搖: '揺', 攝: '摂', 擊: '撃', 收: '収',
  敘: '叙', 數: '数', 齊: '斉', 齋: '斎', 斷: '断', 旣: '既', 舊: '旧', 晝: '昼',
  曉: '暁', 榮: '栄', 櫻: '桜', 棧: '桟', 條: '条', 樂: '楽', 樣: '様', 權: '権',
  橫: '横', 缺: '欠', 歐: '欧', 歡: '歓', 齒: '歯', 歲: '歳', 歸: '帰', 殘: '残',
  殼: '殻', 每: '毎', 氣: '気', 澤: '沢', 淺: '浅', 濱: '浜', 淚: '涙', 淨: '浄',
  澁: '渋', 溪: '渓', 濟: '済', 滿: '満', 滯: '滞', 瀧: '滝', 潛: '潜', 濕: '湿',
  瀨: '瀬', 灣: '湾', 燈: '灯', 爐: '炉', 燒: '焼', 爭: '争', 犧: '犠', 獨: '独',
  狹: '狭', 獵: '猟', 獸: '獣', 獻: '献', 畫: '画', 疊: '畳', 發: '発', 盜: '盗',
  縣: '県', 碎: '砕', 禮: '礼', 禪: '禅', 祕: '秘', 稱: '称', 穗: '穂', 穩: '穏',
  竊: '窃', 龍: '竜', 粹: '粋', 絲: '糸', 繪: '絵', 經: '経', 繼: '継', 續: '続',
  繩: '縄', 縱: '縦', 總: '総', 纖: '繊', 罐: '缶', 聲: '声', 聽: '聴', 膽: '胆',
  腦: '脳', 臟: '臓', 與: '与', 舍: '舎', 鋪: '舗', 辭: '辞', 艷: '艶', 藝: '芸',
  莖: '茎', 莊: '荘', 藏: '蔵', 藥: '薬', 薰: '薫', 蟲: '虫', 螢: '蛍', 蠶: '蚕',
  蠻: '蛮', 裝: '装', 霸: '覇', 覺: '覚', 覽: '覧', 觀: '観', 觸: '触', 譯: '訳',
  證: '証', 讀: '読', 謠: '謡', 讓: '譲', 豐: '豊', 贊: '賛', 賣: '売', 賴: '頼',
  踐: '践', 轉: '転', 輕: '軽', 邊: '辺', 遞: '逓', 遲: '遅', 鄕: '郷', 醉: '酔',
  釀: '醸', 釋: '釈', 錢: '銭', 鑄: '鋳', 鍊: '錬', 關: '関', 鬪: '闘', 陷: '陥',
  險: '険', 隨: '随', 隱: '隠', 鄰: '隣', 隸: '隷', 雙: '双', 雜: '雑', 靈: '霊',
  靜: '静', 顏: '顔', 餘: '余', 驛: '駅', 驅: '駆', 騷: '騒', 驗: '験', 髓: '髄',
  體: '体', 髮: '髪', 雞: '鶏', 麥: '麦', 默: '黙', 點: '点', 黨: '党', 齡: '齢',
  龜: '亀', 兒: '児', 儘: '尽', 盡: '尽', 圓: '円', 國: '国', 團: '団', 圍: '囲',
  圈: '圏', 圖: '図', 實: '実', 寶: '宝', 寫: '写', 專: '専', 對: '対', 壽: '寿',
  學: '学', 譽: '誉', 會: '会', 壞: '壊', 劑: '剤', 屬: '属', 傳: '伝', 廳: '庁',
  應: '応', 壓: '圧', 醫: '医', 嚴: '厳', 檢: '検', 劍: '剣', 儉: '倹', 顯: '顕',
  單: '単', 彈: '弾', 亂: '乱', 萬: '万', 勵: '励', 區: '区', 毆: '殴', 樞: '枢',
  廢: '廃', 佛: '仏', 兩: '両', 乘: '乗', 剩: '剰', 來: '来', 墮: '堕', 價: '価',
  假: '仮', 處: '処', 虛: '虚', 號: '号', 寬: '寛', 寢: '寝', 屆: '届', 嶽: '岳',
  峽: '峡', 帶: '帯', 貳: '弐', 從: '従', 德: '徳', 變: '変', 勸: '勧',
  營: '営', 勳: '勲', 徑: '径', 恆: '恒', 參: '参', 肅: '粛', 獎: '奨',
  將: '将', 孃: '嬢', 壤: '壌', 囑: '嘱', 晉: '晋', 壯: '壮', 瘦: '痩', 癡: '痴',
  鹽: '塩', 沒: '没', 豫: '予', 亞: '亜', 惡: '悪', 壹: '壱', 奧: '奥', 卷: '巻',
  彌: '弥', 辨: '弁', 麵: '麺', 貓: '猫', 颱: '台', 傢: '家', 俱: '具',
};

const VI_STOPWORDS = new Set([
  'của', 'và', 'là', 'một', 'những', 'các', 'sự', 'việc', 'cái', 'người', 'từ', 'có', 'được',
  'bị', 'ở', 'trong', 'cho', 'với', 'không', 'làm', 'ra', 'vào', 'đi', 'lại', 'lên', 'xuống',
  'để', 'như', 'khi', 'rất', 'hay', 'hoặc', 'theo', 'về', 'đến', 'bằng', 'này', 'đó', 'thì',
  'mà', 'bởi', 'tại', 'tính', 'cách', 'chất', 'đồ', 'vật', 'loại', 'dạng', 'nơi', 'chỉ',
  'đã', 'sẽ', 'đang', 'cũng', 'còn', 'nếu', 'vì', 'nhưng', 'lượng', 'danh', 'động', 'phó',
  'giới', 'liên', 'trợ', 'đại', 'số', 'thể', 'bộ', 'phận', 'mặt', 'bên', 'phía', 'hướng',
  'giữa', 'trên', 'dưới', 'trước', 'sau', 'ngoài', 'qua', 'sang', 'hết', 'xong', 'bản',
]);

// Single-word Vietnamese glosses too polysemous for unconfirmed vi_gloss matching
const AMBIGUOUS_SINGLE_VI = new Set([
  'dùng', 'giỏi', 'nóng', 'vàng', 'nhảy', 'chơi', 'nhìn', 'hỏi', 'nghe', 'lớn', 'nhỏ', 'tốt',
  'xấu', 'mới', 'cũ', 'về', 'trên', 'dưới', 'trong', 'ngoài', 'nhiều', 'ít', 'bộ', 'tờ',
  'cửa', 'ông', 'bà', 'thân', 'dịch', 'vừa', 'thường', 'tính', 'câu', 'đặt', 'lấy', 'mang',
  'gửi', 'mở', 'đóng', 'bị', 'chịu', 'đối', 'sau', 'trước', 'gần', 'xa', 'cao', 'thấp',
  'nhanh', 'chậm', 'vui', 'buồn', 'đẹp', 'sâu', 'nông', 'cạn', 'phím', 'áo', 'căn', 'đổi',
  'thay', 'bày', 'đưa', 'chuyển', 'nói', 'biết', 'hiểu', 'muốn', 'cần', 'phải', 'thử',
]);

// Explicit remap from legacy YouTube ASR chapter tempIds to canonical video-frame N5 grammar IDs
const N5_GRAMMAR_REMAP: Record<string, string> = {
  'yg:n5:1:1': 'yg:n5:1:1', 'yg:n5:1:3': 'yg:n5:1:1', 'yg:n5:1:5': 'yg:n5:1:3',
  'yg:n5:1:6': 'yg:n5:1:4', 'yg:n5:1:7': 'yg:n5:1:5', 'yg:n5:1:8': 'yg:n5:1:6',
  'yg:n5:2:19': 'yg:n5:2:6',
  'yg:n5:3:23': 'yg:n5:3:2', 'yg:n5:3:27': 'yg:n5:3:5',
  'yg:n5:4:33': 'yg:n5:4:5', 'yg:n5:4:34': 'yg:n5:4:6', 'yg:n5:4:35': 'yg:n5:4:7',
  'yg:n5:5:36': 'yg:n5:5:1', 'yg:n5:5:40': 'yg:n5:5:2', 'yg:n5:5:42': 'yg:n5:5:3',
  'yg:n5:5:45': 'yg:n5:5:4', 'yg:n5:5:47': 'yg:n5:5:5',
  'yg:n5:6:48': 'yg:n5:6:1', 'yg:n5:6:55': 'yg:n5:6:4', 'yg:n5:6:56': 'yg:n5:6:5',
  'yg:n5:6:57': 'yg:n5:6:5', 'yg:n5:6:58': 'yg:n5:6:6', 'yg:n5:6:59': 'yg:n5:6:6',
  'yg:n5:7:70': 'yg:n5:7:5',
  'yg:n5:8:71': 'yg:n5:8:1', 'yg:n5:8:72': 'yg:n5:8:2', 'yg:n5:8:74': 'yg:n5:8:4',
  'yg:n5:8:75': 'yg:n5:8:6', 'yg:n5:8:77': 'yg:n5:8:8', 'yg:n5:8:78': 'yg:n5:8:8',
  'yg:n5:9:81': 'yg:n5:9:1', 'yg:n5:9:87': 'yg:n5:9:4', 'yg:n5:9:93': 'yg:n5:9:5',
  'yg:n5:9:94': 'yg:n5:9:6', 'yg:n5:9:95': 'yg:n5:9:6',
  'yg:n5:10:98': 'yg:n5:10:2', 'yg:n5:10:101': 'yg:n5:10:5', 'yg:n5:10:103': 'yg:n5:10:4',
  'yg:n5:10:105': 'yg:n5:10:6',
  'yg:n5:11:108': 'yg:n5:11:1', 'yg:n5:11:109': 'yg:n5:11:1', 'yg:n5:11:110': 'yg:n5:11:2',
  'yg:n5:11:111': 'yg:n5:11:3', 'yg:n5:11:112': 'yg:n5:11:4', 'yg:n5:11:114': 'yg:n5:11:6',
  'yg:n5:11:115': 'yg:n5:11:7',
  'yg:n5:12:119': 'yg:n5:12:4', 'yg:n5:12:120': 'yg:n5:12:5', 'yg:n5:12:121': 'yg:n5:12:6',
  'yg:n5:12:122': 'yg:n5:12:7',
  'yg:n5:13:123': 'yg:n5:13:1', 'yg:n5:13:125': 'yg:n5:13:3', 'yg:n5:13:126': 'yg:n5:13:4',
  'yg:n5:13:128': 'yg:n5:13:6',
  'yg:n5:14:132': 'yg:n5:14:2', 'yg:n5:14:133': 'yg:n5:14:3',
  'yg:n5:15:137': 'yg:n5:15:1',
  'yg:n5:16:145': 'yg:n5:16:1', 'yg:n5:16:149': 'yg:n5:16:2', 'yg:n5:16:151': 'yg:n5:16:4',
  'yg:n5:16:152': 'yg:n5:16:5', 'yg:n5:16:155': 'yg:n5:16:7',
  'yg:n5:17:157': 'yg:n5:17:2', 'yg:n5:17:158': 'yg:n5:17:3', 'yg:n5:17:159': 'yg:n5:17:4',
  'yg:n5:18:163': 'yg:n5:18:3', 'yg:n5:18:165': 'yg:n5:18:2', 'yg:n5:18:168': 'yg:n5:18:5',
  'yg:n5:19:174': 'yg:n5:19:2', 'yg:n5:19:177': 'yg:n5:19:4', 'yg:n5:19:179': 'yg:n5:19:5',
  'yg:n5:21:188': 'yg:n5:21:1', 'yg:n5:21:194': 'yg:n5:21:4',
  'yg:n5:22:199': 'yg:n5:22:2',
  'yg:n5:23:202': 'yg:n5:23:1', 'yg:n5:23:204': 'yg:n5:23:4',
  'yg:n5:25:212': 'yg:n5:25:1', 'yg:n5:25:216': 'yg:n5:25:5',
  // Legacy YouTube ASR N4 tempIds -> canonical video-frame N4 grammar IDs
  'yg:n4:27:220': 'yg:n4:27:1',
  'yg:n4:28:222': 'yg:n4:28:1', 'yg:n4:28:224': 'yg:n4:28:3', 'yg:n4:28:226': 'yg:n4:28:5',
  'yg:n4:29:228': 'yg:n4:29:2', 'yg:n4:29:229': 'yg:n4:29:3',
  'yg:n4:30:234': 'yg:n4:30:1', 'yg:n4:30:238': 'yg:n4:30:5', 'yg:n4:30:240': 'yg:n4:30:7',
  'yg:n4:30:241': 'yg:n4:30:8', 'yg:n4:30:242': 'yg:n4:30:9',
  'yg:n4:31:246': 'yg:n4:31:4', 'yg:n4:31:249': 'yg:n4:31:5',
  'yg:n4:32:250': 'yg:n4:32:1', 'yg:n4:32:251': 'yg:n4:32:2', 'yg:n4:32:252': 'yg:n4:32:3',
  'yg:n4:33:256': 'yg:n4:33:1', 'yg:n4:33:258': 'yg:n4:33:3', 'yg:n4:33:260': 'yg:n4:33:5',
  'yg:n4:34:261': 'yg:n4:34:1',
  'yg:n4:35:268': 'yg:n4:35:1', 'yg:n4:35:269': 'yg:n4:35:2', 'yg:n4:35:271': 'yg:n4:35:4',
  'yg:n4:35:272': 'yg:n4:35:5',
  'yg:n4:36:273': 'yg:n4:36:1', 'yg:n4:36:274': 'yg:n4:36:2',
  'yg:n4:37:279': 'yg:n4:37:1', 'yg:n4:37:281': 'yg:n4:37:2', 'yg:n4:37:284': 'yg:n4:37:5',
  'yg:n4:38:288': 'yg:n4:38:2', 'yg:n4:38:291': 'yg:n4:38:5',
  'yg:n4:39:296': 'yg:n4:39:3',
  'yg:n4:40:299': 'yg:n4:40:2', 'yg:n4:40:300': 'yg:n4:40:3',
  'yg:n4:42:308': 'yg:n4:42:1', 'yg:n4:42:309': 'yg:n4:42:2', 'yg:n4:42:310': 'yg:n4:42:3',
  'yg:n4:43:312': 'yg:n4:43:1', 'yg:n4:43:314': 'yg:n4:43:3',
  'yg:n4:44:316': 'yg:n4:44:1', 'yg:n4:44:318': 'yg:n4:44:3',
  'yg:n4:45:321': 'yg:n4:45:1', 'yg:n4:45:322': 'yg:n4:45:2',
  'yg:n4:46:323': 'yg:n4:46:1', 'yg:n4:46:325': 'yg:n4:46:3', 'yg:n4:46:326': 'yg:n4:46:4',
  'yg:n4:46:327': 'yg:n4:46:5',
  'yg:n4:47:329': 'yg:n4:47:2',
  'yg:n4:48:330': 'yg:n4:48:1', 'yg:n4:48:331': 'yg:n4:48:2',
};

// Fix rare Mazii short-token extraction glitches on YouTube N5-N4 vocab items
const JLPT_GLOSS_FIX: Record<string, string> = {
  '水': 'nước',
  '仕事': 'công việc',
  '中': 'bên trong; trong',
  '目': 'mắt',
  '鍵': 'chìa khóa',
  '場合': 'trường hợp',
  '服': 'quần áo; trang phục',
  '着物': 'kimono; trang phục truyền thống',
  '聞く': 'nghe; hỏi',
  'ポケット': 'túi áo; túi quần',
  '葉': 'lá cây',
  '深い': 'sâu; sâu sắc',
  '浅い': 'cạn; nông',
  'お宅': 'nhà (ngài)',
  '上げる': 'giơ lên; tặng',
  'バス': 'xe buýt; bồn tắm',
  '薬': 'thuốc',
  '口': 'miệng',
  'まだ': 'vẫn, còn; (với phủ định) vẫn chưa',
};

// Curated exclusions where homographs or divergent senses falsely collide across languages
const VOCAB_MAPPING_DENYLIST = new Set([
  '不客气|何も',
  '对不起|あのう',
  '抱歉|あのう',
  '打算|勘定',
  '集合|セット',
  '别|不可',
  '吹牛|上手',
  '热门|熱い',
  '动机|エンジン',
  '用户|召し上がる',
  '况且|もっと',
  '当地|ところ',
  '当面|向こう',
  '当前|向こう',
  '了不起|上手',
  '参与|受ける',
  '答应|答え',
  '单位|局',
  '单元|局',
  '规律|法律',
  '档案|材料',
  '举动|風',
  '行为|風',
  '行动|風',
  '针对|場合',
  '对于|場合',
  '结果|仕事',
  '菜|食べ物',
  '一些|少し',
  '一下|少し',
  '明白|知る',
  '好|いい',
  '多少|いくら',
  '勿|忘れる',
  '捐|捨てる',
  '心灵|賢い',
  '出卖|売る',
  '计较|勘定',
  '张|開く',
  '所|部屋',
  '或许|可能',
  '终止|済む',
  '私人|別々に',
  '私自|一人で',
  '特点|～点',
  '当时|すると',
  '究竟|やっと',
  '毕竟|やっと',
  '归根到底|やっと',
  '终究|やっと',
  '顺便|ところで',
  '冻|込みます',
  '影子|ボール',
  '曾经|～ずつ',
  '支|チーム',
  '辞职|あきらめます',
  '粮食|えさ',
  '劳驾|迷惑',
  '保守|守ります',
  '行列|～製',
  '遗留|戻します',
  '销毁|キャンセルします',
  '揍|磨きます',
  '支配|並べます',
  '配备|並べます',
  '安排|並べます',
  '部署|並べます',
  '计较|計算します',
  '节约|貯金します',
  '节省|貯金します',
  '勤俭|貯金します',
  // N5 semantic false positives
  '小时|～語',
  '乙|月曜日',
  '导致|連れて来ます',
  '改正|修理します',
  '修改|修理します',
  '纠正|修理します',
  '讲座|レポート',
  '地区|コーナー',
  '领域|コーナー',
  '局部|コーナー',
  '区域|コーナー',
  '交流|換えます',
  '商量|換えます',
  '马虎|だいたい',
  '草率|だいたい',
  '毛病|問題',
  '艘|～台',
  '特定|別々に',
  '原始|まず',
  '扎实|きっと',
  '侧|隣',
  '利用率|使います',
  '乘|座ります',
  ...AUDIT_VOCAB_DENYLIST,
]);

const FALSE_FRIEND_FORCE = new Set([
  '次|次',
  '方|方',
  '热|熱',
  '本|本',
  '元|元',
  '空|空',
  '差|差',
  '趣味|趣味',
]);

const COGNATE_VI_SYNONYMS = new Set([
  '人|人',
  '男|男',
  '简单|簡単',
  '夜|夜',
  '枝|枝',
  '理由|理由',
  '故障|故障',
  '可能|可能',
  '外|外',
  '花|花',
  '表现|表現',
  '材料|材料',
  '场所|場所',
  '利用|利用',
  '犬|犬',
  '石油|石油',
  '干杯|乾杯',
  '资料|資料',
  '问题|問題',
  '梦|夢',
  '绿|緑',
  '十|十',
  '车|車',
  '样子|様子',
  '景色|景色',
  '梅|梅',
  '嫌|嫌',
  '年|年',
  '口|口',
  '家具|家具',
  '猫|猫',
  '台风|台風',
]);

const SEMANTIC_MJA_SYNONYMS = new Set([
  '站|駅',
  '电脑|コンピュータ',
  '电脑|パソコン',
  '听|聞く',
  '工作|仕事',
  '眼睛|目',
  '钥匙|鍵',
  '洗手间|トイレ',
  '飞机|飛行機',
  '手机|電話',
  '杯子|コップ',
  '米饭|ご飯',
  '菜单|メニュー',
]);

async function readJsonIfExists<T>(path: string): Promise<T | null> {
  try {
    await stat(path);
    return JSON.parse(await readFile(path, 'utf8')) as T;
  } catch {
    return null;
  }
}

function firstVal(v: string | string[] | undefined): string | undefined {
  if (!v) return undefined;
  return Array.isArray(v) ? v[0] : v;
}

function stripDiacritics(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function cleanWordKey(w: string): string {
  return w
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/[…·・\s]/g, '')
    .trim();
}

function cleanCourseraViGloss(raw: string, word: string): string {
  let s = raw.normalize('NFC').replace(/\s+/g, ' ').trim();
  s = s.replace(/thể hiệntrọng/g, 'thể hiện kính trọng');
  s = s.replace(/ngôi 3nam/g, 'ngôi 3 nam');
  s = s.replace(/\(ngôi 3$/g, '(ngôi 3 nữ)');
  if (word === '国' && s === 'Đất nước, nước nhà, tổ') s = 'Đất nước, nước nhà, tổ quốc';
  if (word === '祖父' && s === 'ông tổ') s = 'ông nội';
  s = s.replace(/\s+\)/g, ')').replace(/\(\s+/g, '(').replace(/[,;]\s*$/, '').trim();
  return s;
}

function buildConverters(s2tw: OpenCCJson, tw2s: OpenCCJson) {
  const stPhrases = s2tw.dicts.STPhrases ?? {};
  const stChars = s2tw.dicts.STCharacters ?? {};
  const twVars = s2tw.dicts.TWVariants ?? {};
  const tsChars = tw2s.dicts.TSCharacters ?? {};

  const toTrad = (text: string): string => {
    const phraseHit = firstVal(stPhrases[text]);
    let out = phraseHit ?? [...text].map((ch) => firstVal(stChars[ch]) ?? ch).join('');
    out = [...out].map((ch) => firstVal(twVars[ch]) ?? ch).join('');
    return out;
  };

  const toSimpChar = (ch: string): string => firstVal(tsChars[ch]) ?? ch;

  const toCanonical = (text: string, isJapanese: boolean): string => {
    const cleaned = cleanWordKey(text);
    const base = isJapanese
      ? [...cleaned].map((ch) => SHINJITAI_TO_TRAD[ch] ?? ch).join('')
      : toTrad(cleaned);
    return [...base].map((ch) => VARIANT_UNIFY[ch] ?? ch).join('');
  };

  return { toTrad, toSimpChar, toCanonical };
}

function sanitizePinyin(raw: string): string {
  return raw
    .replace(/&nbsp;|&#160;|&#xa0;/gi, ' ')
    .replace(/·/g, '')
    .replace(/ɑ/g, 'a')
    .replace(/ɡ/g, 'g')
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeHskExample(word: string, raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const ex = raw.replace(/&nbsp;|&#160;|&#xa0;/gi, ' ').replace(/\s+/g, ' ').trim();
  if (!ex || ex.length < 4) return undefined;
  if (BAD_HSK_EXAMPLE_RE.test(ex)) return undefined;
  const key = cleanWordKey(word);
  if (!key || !ex.includes(key)) return undefined;
  const guard = BAD_EXAMPLE_SUBSTRING_GUARDS[word];
  if (guard && guard.test(ex)) {
    // Allow only if the target word also appears outside the colliding compound
    const stripped = ex.replace(new RegExp(guard.source, 'g'), '');
    if (!stripped.includes(key)) return undefined;
  }
  // Drop disconnected raw vocab-list fragments (e.g. "凡是不料", "偏偏姑且", "错.许多.快速")
  if (ex.length <= key.length + 3 && !/[。？！?!，,；;]/.test(ex)) return undefined;
  if (/^[\u4e00-\u9fff]{2,4}[/、][\u4e00-\u9fff]{2,4}/.test(ex)) return undefined;
  if (/[\u4e00-\u9fff]\.[\u4e00-\u9fff]/.test(ex)) return undefined;
  return ex;
}

function computeHskHanViet(
  word: string,
  pinyin: string,
  hanziMap: Record<string, string | Record<string, string>>,
  trad?: string,
): string {
  if (HANVIET_WORD_OVERRIDES[word]) return HANVIET_WORD_OVERRIDES[word];
  const syls = sanitizePinyin(pinyin)
    .toLowerCase()
    .split(/[\s',·/-]+/)
    .filter(Boolean);
  const chars = [...word].filter((c) => CJK_RE.test(c));
  const tradChars = trad ? [...trad].filter((c) => CJK_RE.test(c)) : [];
  const out: string[] = [];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const tCh = tradChars[i];
    const syl = syls[i];
    if (tCh && HANVIET_TRAD_OVERRIDE[tCh]) {
      out.push(HANVIET_TRAD_OVERRIDE[tCh]);
      continue;
    }
    const poly = HANVIET_POLYPHONE[ch];
    if (poly && syl && poly[syl]) {
      out.push(poly[syl]);
      continue;
    }
    if (HANVIET_CHAR_DEFAULT[ch]) {
      out.push(HANVIET_CHAR_DEFAULT[ch]);
      continue;
    }
    const entry = hanziMap[ch];
    if (!entry) continue;
    if (typeof entry === 'string') {
      out.push(entry.split(/[.,;/]/)[0].trim());
    } else {
      const exact = syl ? entry[syl] : undefined;
      const loose =
        exact ??
        (syl ? Object.entries(entry).find(([k]) => stripDiacritics(k) === stripDiacritics(syl))?.[1] : undefined);
      const val = loose ?? Object.values(entry)[0];
      if (val) out.push(val.split(/[.,;/]/)[0].trim());
    }
  }
  return out.join(' ');
}

function computeJlptHanViet(
  word: string,
  kanjiMap: Map<string, string>,
  hanziMap: Record<string, string | Record<string, string>>,
  toSimpChar: (ch: string) => string,
): string {
  const out: string[] = [];
  for (const ch of word) {
    if (!CJK_RE.test(ch)) continue;
    const km = kanjiMap.get(ch);
    if (km) {
      out.push(km);
      continue;
    }
    const trad = SHINJITAI_TO_TRAD[ch] ?? ch;
    const kmTrad = kanjiMap.get(trad);
    if (kmTrad) {
      out.push(kmTrad);
      continue;
    }
    const hz = hanziMap[ch] ?? hanziMap[toSimpChar(trad)];
    if (typeof hz === 'string') {
      out.push(hz.split(/[.,;/]/)[0].trim());
    } else if (hz) {
      const first = Object.values(hz)[0];
      if (first) out.push(first.split(/[.,;/]/)[0].trim());
    }
  }
  return out.join(' ');
}

function parseJaGlosses(mJa: string | undefined): string[] {
  if (!mJa) return [];
  const cleaned = mJa
    .replace(/[（(][^）)]*[）)]/g, ' ')
    .replace(/[\[【][^\]】]*[\]】]/g, ' ')
    .replace(/[〜～]/g, '');
  const tokens = cleaned
    .split(/[\n,、;；/／・。|]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s.length <= 16);
  const out = new Set<string>();
  for (const t of tokens) {
    out.add(t);
    if (t.endsWith('する') && t.length >= 4) out.add(t.slice(0, -2));
    if (t.endsWith('な') && t.length >= 3 && CJK_RE.test(t[0])) out.add(t.slice(0, -1));
  }
  return [...out];
}

function extractViGlosses(text: string): string[] {
  return text
    .normalize('NFC')
    .replace(/[（(][^）)]*[）)]/g, ' ')
    .split(/[;；,\n/]+/)
    .map((s) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim())
    .filter((s) => s.length >= 2);
}

function extractViContentTokens(text: string): Set<string> {
  const tokens = new Set<string>();
  for (const g of extractViGlosses(text)) {
    for (const tok of g.split(' ')) {
      if (tok.length >= 2 && !VI_STOPWORDS.has(tok)) tokens.add(tok);
    }
  }
  return tokens;
}

function hasViSemanticOverlap(hskMean: string, jlptMean: string): boolean {
  const hGlosses = extractViGlosses(hskMean);
  const jGlosses = new Set(extractViGlosses(jlptMean));
  for (const g of hGlosses) {
    if (jGlosses.has(g)) return true;
  }
  const hToks = extractViContentTokens(hskMean);
  const jToks = extractViContentTokens(jlptMean);
  let shared = 0;
  for (const t of hToks) {
    if (jToks.has(t)) shared++;
  }
  if (shared >= 2) return true;
  if (shared === 1 && (hToks.size === 1 || jToks.size === 1) && hToks.size <= 2 && jToks.size <= 2) return true;
  if (shared === 1 && jToks.size === 1 && hGlosses.some((g) => g.split(' ').includes([...jToks][0]))) return true;
  return false;
}

function shortGloss(m: string): string {
  return m
    .replace(/[（(][^）)]*[）)]/g, '')
    .split(/[;；,\n]/)[0]
    .trim()
    .slice(0, 48);
}

function extractKanjiShortMeaning(detail: string | undefined): string {
  if (!detail) return '';
  for (const rawLine of detail.split('\n')) {
    const line = rawLine.trim();
    if (!line || /^VD\s*:/i.test(line)) continue;
    const cleaned = line
      .replace(/^\d+\.\s*/, '')
      .replace(/^\([^)]*\)\s*/, '')
      .split(/##|[;；]/)[0]
      .trim();
    if (cleaned && !/^\d+$/.test(cleaned)) return cleaned.slice(0, 72);
  }
  return '';
}

function extractCjkChars(text: string): string[] {
  const out: string[] = [];
  for (const ch of text) {
    if (CJK_RE.test(ch)) out.push(ch);
  }
  return out;
}

interface GrammarCorrespondenceSpec {
  hskTempId: string;
  jlptTempId: string;
  kind: GrammarMappingKind;
  score: number;
  note: string;
}

// Verified canonical correspondences between Coursera HSK 1-6 (including video-slide grammar) and YouTube JLPT N5-N4 grammar
const GRAMMAR_CORRESPONDENCES: GrammarCorrespondenceSpec[] = [
  // HSK 1 — extracted from Coursera video lecture slides (M1–M6, 30 lectures)
  { hskTempId: 'slide:hsk-1:8ExrU:1', jlptTempId: 'yg:n5:1:6', kind: 'equivalent', score: 0.95, note: 'Cùng dùng đại từ nghi vấn giữ nguyên vị trí trong câu (什么 ↔ なに/だれ), không đảo ngữ.' },
  { hskTempId: 'slide:hsk-1:RoZdy:1', jlptTempId: 'yg:n5:1:6', kind: 'equivalent', score: 0.96, note: 'Câu hỏi có từ để hỏi giữ đúng trật tự câu trần thuật:「哪国人」↔「お国はどちらですか」.' },
  { hskTempId: 'slide:hsk-1:RoZdy:2', jlptTempId: 'yg:n5:1:3', kind: 'equivalent', score: 0.97, note: 'Câu phán đoán danh từ giới thiệu quốc tịch:「我是中国/美国人」↔「わたしは〜人です」.' },
  { hskTempId: 'slide:hsk-1:RoZdy:3', jlptTempId: 'yg:n5:1:7', kind: 'equivalent', score: 0.98, note: 'Biểu thị sự tương đồng ("cũng"): phó từ「也」đặt trước động từ tương đương trợ từ「も」.' },
  { hskTempId: 'slide:hsk-1:CJCd1:1', jlptTempId: 'yg:n5:1:8', kind: 'equivalent', score: 0.99, note: 'Trợ từ sở hữu/định ngữ danh từ:「A 的 B」tương đương trực tiếp「A の B」.' },
  { hskTempId: 'slide:hsk-1:CJCd1:2', jlptTempId: 'yg:n5:11:111', kind: 'partial', score: 0.90, note: 'Hỏi số lượng/số điện thoại bằng「多少」tương ứng các từ để hỏi số lượng「いくつ / なんばん」.' },
  { hskTempId: 'slide:hsk-1:gadGV:2', jlptTempId: 'yg:n5:8:75', kind: 'equivalent', score: 0.97, note: 'Hỏi nhận xét, tình trạng ("thế nào?"):「…怎么样？」tương đương trực tiếp「S は どうですか。」.' },
  { hskTempId: 'slide:hsk-1:tyF9W:1', jlptTempId: 'yg:n5:10:101', kind: 'equivalent', score: 0.97, note: 'Đại từ nghi vấn hỏi người「谁 (shéi)」tương đương「だれ / どなた」.' },
  { hskTempId: 'slide:hsk-1:tyF9W:2', jlptTempId: 'yg:n5:8:71', kind: 'contrast', score: 0.92, note: 'Câu vị ngữ tính từ: tiếng Trung KHÔNG dùng「是」mà thường đệm「很」; tiếng Nhật nối trực tiếp Aい/Aな + です.' },
  { hskTempId: 'slide:hsk-1:4PYoi:1', jlptTempId: 'yg:n5:9:87', kind: 'partial', score: 0.92, note: 'Biểu thị sở hữu「有 / 没有」tương đương「N があります / ありません」(với người/động vật tiếng Nhật dùng います).' },
  { hskTempId: 'slide:hsk-1:4PYoi:2', jlptTempId: 'yg:n5:1:5', kind: 'equivalent', score: 0.99, note: 'Đều thêm tiểu từ nghi vấn vào cuối câu trần thuật để tạo câu hỏi Có/Không:「…吗？」↔「…か。」.' },
  { hskTempId: 'slide:hsk-1:4PYoi:3', jlptTempId: 'yg:n5:11:108', kind: 'equivalent', score: 0.94, note: 'Cả hai ngôn ngữ đều dùng lượng từ riêng cho động vật nhỏ:「只 (zhī)」↔「匹 (ひき)」.' },
  { hskTempId: 'slide:hsk-1:tQDH8:1', jlptTempId: 'yg:n5:6:56', kind: 'equivalent', score: 0.98, note: 'Nơi diễn ra hành động đặt trước động từ:「在 + Địa điểm + V」↔「Địa điểm で Vます」.' },
  { hskTempId: 'slide:hsk-1:tQDH8:2', jlptTempId: 'yg:n5:14:133', kind: 'partial', score: 0.92, note: 'Trợ từ「呢」cuối câu nhấn mạnh hành động đang diễn ra (hội thoại tự nhiên), tương ứng thể tiếp diễn「Vています」.' },
  { hskTempId: 'slide:hsk-1:tQDH8:3', jlptTempId: 'yg:n5:4:35', kind: 'equivalent', score: 0.98, note: 'Nối liệt kê hoàn toàn hai danh từ ("và"):「A 和 B」tương đương trực tiếp「N1 と N2」.' },
  { hskTempId: 'slide:hsk-1:qNf0E:1', jlptTempId: 'yg:n5:18:163', kind: 'equivalent', score: 0.97, note: 'Kỹ năng học được ("biết làm gì"):「会 + V」tương đương「Vる ことができます」.' },
  { hskTempId: 'slide:hsk-1:qNf0E:2', jlptTempId: 'yg:n5:16:155', kind: 'partial', score: 0.91, note: 'Hỏi cách thức làm việc gì:「怎么 + V？」tương đương「どうやって + V？」.' },
  { hskTempId: 'slide:hsk-1:iD9db:1', jlptTempId: 'yg:n5:13:126', kind: 'equivalent', score: 0.96, note: 'Diễn đạt mong muốn làm gì:「想 + V」tương đương trực tiếp「V(ます)たいです」.' },
  { hskTempId: 'slide:hsk-1:aReV3:1', jlptTempId: 'yg:n5:4:33', kind: 'equivalent', score: 0.96, note: 'Hỏi và nói giờ cụ thể:「几点 (点/分)」tương đương「何時(に) (時/分)」.' },
  { hskTempId: 'slide:hsk-1:aReV3:2', jlptTempId: 'yg:n5:6:59', kind: 'equivalent', score: 0.96, note: 'Câu rủ rê, đề nghị cùng làm ("nhé!"):「…吧！」tương đương「Vましょう。」.' },
  { hskTempId: 'slide:hsk-1:aReV3:3', jlptTempId: 'yg:n5:5:47', kind: 'equivalent', score: 0.98, note: 'Từ để hỏi thời điểm ("khi nào"):「什么时候」tương đương trực tiếp「いつ」.' },
  { hskTempId: 'slide:hsk-1:4pc30:1', jlptTempId: 'yg:n5:1:1', kind: 'contrast', score: 0.90, note: 'Câu vị ngữ danh từ (tuổi, ngày tháng, thứ): tiếng Trung lược bỏ「是」(今天星期一), tiếng Nhật vẫn giữ「です」.' },
  { hskTempId: 'slide:hsk-1:GewMj:1', jlptTempId: 'yg:n5:10:103', kind: 'equivalent', score: 0.97, note: 'Nêu vị trí tồn tại của người/vật:「S 在 地点」↔「N1 は 地点 にあります/います」(Nhật tách vật ある và người いる).' },
  { hskTempId: 'slide:hsk-1:GewMj:3', jlptTempId: 'yg:n5:19:179', kind: 'partial', score: 0.90, note: 'Biểu thị sự biến đổi trạng thái mới (下雨了 / 天气冷了): tiếng Trung dùng「了」cuối câu, tiếng Nhật dùng「なります」.' },
  { hskTempId: 'slide:hsk-1:AKqKW:1', jlptTempId: 'yg:n5:23:202', kind: 'equivalent', score: 0.98, note: 'Mệnh đề chỉ thời điểm ("lúc / khi"):「…的时候」tương đương trực tiếp「…とき」.' },
  { hskTempId: 'slide:hsk-1:AKqKW:2', jlptTempId: 'yg:n5:8:72', kind: 'equivalent', score: 0.94, note: 'Phủ định tính từ: tiếng Trung dùng「不 + Adj」(bỏ 很), tiếng Nhật chia「Aくないです / Aじゃありません」.' },
  { hskTempId: 'slide:hsk-1:AKqKW:3', jlptTempId: 'yg:n5:16:151', kind: 'equivalent', score: 0.96, note: 'Cấu trúc Chủ đề lớn + Chủ ngữ nhỏ miêu tả đặc điểm:「北京秋天天气很好」↔「S は N が A です」.' },
  { hskTempId: 'slide:hsk-1:BcapC:1', jlptTempId: 'yg:n5:18:168', kind: 'equivalent', score: 0.96, note: 'Mốc thời gian trước một hành động/thời điểm:「V/Thời gian + 前」tương đương「Vる / Nの + まえに」.' },
  { hskTempId: 'slide:hsk-1:BcapC:2', jlptTempId: 'yg:n5:5:40', kind: 'equivalent', score: 0.97, note: 'Hỏi địa điểm đi tới hoặc ở đâu:「哪里 / 哪儿」tương đương trực tiếp「どこ」.' },
  { hskTempId: 'slide:hsk-1:BcapC:3', jlptTempId: 'yg:n5:7:70', kind: 'partial', score: 0.91, note: 'Hành động đã xảy ra/hoàn tất: tiếng Trung dùng「了」(phủ định「没」), tiếng Nhật dùng quá khứ「Vました / もう Vましたか」.' },
  { hskTempId: 'slide:hsk-1:G7m21:1', jlptTempId: 'yg:n5:6:57', kind: 'equivalent', score: 0.96, note: 'Hỏi nơi làm việc/hành động:「在哪儿工作？」tương đương trực tiếp「どこで働きますか (どこでVますか)」.' },
  { hskTempId: 'slide:hsk-1:G7m21:2', jlptTempId: 'yg:n5:13:128', kind: 'equivalent', score: 0.97, note: 'Đi/đến nơi nào để làm gì:「来/去 + Địa điểm + V」↔「Địa điểm へ V(bỏ ます) に 行く/来る」.' },
  { hskTempId: 'slide:hsk-1:7vmHO:1', jlptTempId: 'yg:n5:6:56', kind: 'partial', score: 0.93, note: 'Đều đặt cụm địa điểm hành động trước động từ chính:「想在医院工作」↔「病院で働きたいです」.' },
  { hskTempId: 'slide:hsk-1:5FC5D:1', jlptTempId: 'yg:n5:14:133', kind: 'equivalent', score: 0.97, note: 'Hành động đang tiếp diễn:「在 + V + 呢」tương đương trực tiếp「Vています」.' },
  { hskTempId: 'slide:hsk-1:5FC5D:2', jlptTempId: 'yg:n5:9:81', kind: 'contrast', score: 0.95, note: 'Sở thích:「喜欢」là động từ mang tân ngữ trực tiếp, còn「好き」là tính từ đuôi な đi với trợ từ「が」.' },
  { hskTempId: 'slide:hsk-1:5FC5D:3', jlptTempId: 'yg:n5:11:108', kind: 'contrast', score: 0.93, note: 'Cùng có lượng từ riêng cho sách vở nhưng khác chữ: tiếng Trung dùng「本 (běn)」, tiếng Nhật dùng「冊 (さつ)」(本 trong tiếng Nhật đếm vật thon dài).' },
  { hskTempId: 'slide:hsk-1:WLQBU:1', jlptTempId: 'yg:n5:19:177', kind: 'partial', score: 0.92, note: 'Liệt kê các hành động luân phiên theo lúc:「有时候…，有时候…」tương ứng với「V1たり、V2たりします」.' },
  { hskTempId: 'slide:hsk-1:WLQBU:2', jlptTempId: 'yg:n5:12:121', kind: 'equivalent', score: 0.97, note: 'So sánh hơn nhất: phó từ「最 (zuì)」tương đương trực tiếp「いちばん」.' },
  { hskTempId: 'slide:hsk-1:gqlHt:1', jlptTempId: 'yg:n5:21:194', kind: 'equivalent', score: 0.95, note: 'Phỏng đoán, xác nhận nhẹ cuối câu ("đúng không / chắc là"):「…吧？」tương đương「…でしょう？」.' },
  { hskTempId: 'slide:hsk-1:gqlHt:2', jlptTempId: 'yg:n5:14:132', kind: 'partial', score: 0.93, note: 'Mời/yêu cầu lịch sự:「请 + V」đặt đầu cụm động từ, còn「Vてください」chia thể て cuối câu.' },
  { hskTempId: 'slide:hsk-1:Mfx9k:1', jlptTempId: 'yg:n5:13:125', kind: 'equivalent', score: 0.97, note: 'Động từ năng nguyện chỉ mong muốn:「想 + V」tương đương trực tiếp「V(ます)たい」.' },
  { hskTempId: 'slide:hsk-1:Mfx9k:2', jlptTempId: 'yg:n5:13:128', kind: 'equivalent', score: 0.97, note: 'Câu liên động mục đích di chuyển:「去商店买东西」↔「店へ買いに行きます」.' },
  { hskTempId: 'slide:hsk-1:0CQZE:1', jlptTempId: 'yg:n5:3:27', kind: 'equivalent', score: 0.99, note: 'Hỏi giá tiền trực tiếp:「多少钱？」tương đương「いくらですか。」.' },
  { hskTempId: 'slide:hsk-1:0CQZE:2', jlptTempId: 'yg:n5:11:110', kind: 'partial', score: 0.91, note: 'Gọi món/mua hàng kèm lượng từ:「一碗米饭 / 一件衣服」tương ứng cấu trúc「N を Lượng từ + ください」.' },
  { hskTempId: 'slide:hsk-1:Emk6w:1', jlptTempId: 'yg:n5:7:70', kind: 'partial', score: 0.92, note: 'Trợ từ động thái「V + 了 + O」chỉ hành động đã hoàn thành, tương ứng thì quá khứ hoàn thành「Vました」.' },
  { hskTempId: 'slide:hsk-1:Emk6w:2', jlptTempId: 'yg:n5:15:137', kind: 'equivalent', score: 0.98, note: 'Xin phép lịch sự ("có được không?"):「…可以吗？」tương đương trực tiếp「Vてもいいですか。」.' },
  { hskTempId: 'slide:hsk-1:qPkrF:1', jlptTempId: 'yg:n5:18:165', kind: 'partial', score: 0.93, note: 'Khả năng/điều kiện cho phép làm gì:「能 + V」tương ứng「Vる ことができます」.' },
  { hskTempId: 'slide:hsk-1:hHj5j:1', jlptTempId: 'yg:n5:13:123', kind: 'partial', score: 0.90, note: 'Yêu cầu/gọi đồ vật muốn dùng:「要 / 想喝…」tương ứng với「N が ほしいです / N をください」.' },
  { hskTempId: 'slide:hsk-1:VNWuo:1', jlptTempId: 'yg:n5:5:45', kind: 'equivalent', score: 0.98, note: 'Cùng ai làm hành động:「和 + Người + V」tương đương trực tiếp「Người と + V」.' },
  { hskTempId: 'slide:hsk-1:VNWuo:2', jlptTempId: 'yg:n5:5:45', kind: 'equivalent', score: 0.97, note: 'Nhấn mạnh làm cùng nhau:「和 + Người + 一起 + V」tương đương「Người と いっしょに V」.' },
  { hskTempId: 'slide:hsk-1:VNWuo:3', jlptTempId: 'yg:n5:5:42', kind: 'equivalent', score: 0.97, note: 'Hỏi và nói phương tiện di chuyển:「怎么去？」↔「なんで行きますか。」và「坐…去」↔「…で行きます」.' },
  { hskTempId: 'slide:hsk-1:4IaQs:1', jlptTempId: 'yg:n4:32:251', kind: 'partial', score: 0.91, note: '「会」dự đoán khả năng xảy ra trong tương lai gần với suy đoán「…でしょう」.' },
  { hskTempId: 'slide:hsk-1:4IaQs:2', jlptTempId: 'yg:n5:11:112', kind: 'partial', score: 0.93, note: 'Số ước lượng thời gian ("khoảng 40-50 phút"):「四、五十分钟」tương ứng cách ước lượng「40〜50分ぐらい」.' },
  { hskTempId: 'slide:hsk-1:STXgr:1', jlptTempId: 'yg:n5:10:105', kind: 'equivalent', score: 0.98, note: 'Trật tự danh từ mốc + phương vị từ giống hệt nhau:「N + (的) + 上面/下面/里面/前面/后面」↔「N + の + うえ/した/なか/まえ/うしろ」.' },
  { hskTempId: 'slide:hsk-1:STXgr:2', jlptTempId: 'yg:n5:3:23', kind: 'partial', score: 0.92, note: 'Hỏi vị trí ngắn gọn「我的小猫呢？」tương ứng câu hỏi vị trí「N は どこですか。」.' },
  // HSK 2 — extracted from Coursera video lecture slides (M1–M6, 24 lectures)
  { hskTempId: 'slide:hsk-2:jHrDH:1', jlptTempId: 'yg:n5:1:5', kind: 'partial', score: 0.92, note: 'Câu hỏi xác nhận chính phản「是不是…？」tương ứng câu hỏi nghi vấn「…ですか。」(hoặc「…ですよね」).' },
  { hskTempId: 'slide:hsk-2:jHrDH:2', jlptTempId: 'yg:n5:1:7', kind: 'equivalent', score: 0.99, note: 'Biểu thị sự giống nhau ("cũng"): phó từ「也」trước động từ tương đương trực tiếp trợ từ「も」.' },
  { hskTempId: 'slide:hsk-2:c3JAW:1', jlptTempId: 'yg:n5:19:174', kind: 'equivalent', score: 0.99, note: 'Trải nghiệm đã từng làm trong quá khứ:「V + 过」tương đương trực tiếp「Vたことがあります」.' },
  { hskTempId: 'slide:hsk-2:c3JAW:3', jlptTempId: 'yg:n5:12:121', kind: 'equivalent', score: 0.98, note: 'So sánh hơn nhất: phó từ「最 (zuì)」tương đương trực tiếp「いちばん」.' },
  { hskTempId: 'slide:hsk-2:KfEer:1', jlptTempId: 'yg:n4:28:222', kind: 'partial', score: 0.91, note: 'Trạng thái/cách thức đi kèm hành động chính:「V1着 + V2」(看着电视吃饭) tương ứng「V1(ます)ながら V2」.' },
  { hskTempId: 'slide:hsk-2:RXGrO:1', jlptTempId: 'yg:n5:11:114', kind: 'equivalent', score: 0.97, note: 'Tần suất trong một khoảng thời gian:「一个星期三次」tương đương trực tiếp「1週間に 3回 Vます」.' },
  { hskTempId: 'slide:hsk-2:RXGrO:3', jlptTempId: 'yg:n5:21:194', kind: 'equivalent', score: 0.96, note: 'Trợ từ suy đoán cuối câu hỏi:「…吧？」tương đương trực tiếp「…でしょう？」.' },
  { hskTempId: 'slide:hsk-2:LSHTu:1', jlptTempId: 'yg:n5:6:58', kind: 'equivalent', score: 0.96, note: 'Câu đề nghị rủ rê lịch sự:「…好吗？」tương ứng với「Vませんか。」.' },
  { hskTempId: 'slide:hsk-2:LSHTu:2', jlptTempId: 'yg:n5:15:137', kind: 'equivalent', score: 0.99, note: 'Xin phép lịch sự:「可以……吗？」tương đương trực tiếp「Vてもいいですか。」.' },
  { hskTempId: 'slide:hsk-2:LSHTu:3', jlptTempId: 'yg:n5:19:179', kind: 'partial', score: 0.91, note: 'Biểu thị sự biến đổi tình huống mới: tiếng Trung thêm「了」cuối câu, tiếng Nhật dùng「なります」.' },
  { hskTempId: 'slide:hsk-2:LSHTu:4', jlptTempId: 'yg:n5:6:59', kind: 'equivalent', score: 0.96, note: 'Đề nghị/quyết định cùng làm:「…吧。」tương đương「Vましょう。」.' },
  { hskTempId: 'slide:hsk-2:KdUJG:2', jlptTempId: 'yg:n4:31:246', kind: 'partial', score: 0.92, note: 'Diễn đạt ý định, kế hoạch sắp làm:「要 + V」tương ứng với「Vる つもりです / 予定です」.' },
  { hskTempId: 'slide:hsk-2:liYuy:1', jlptTempId: 'yg:n5:7:70', kind: 'equivalent', score: 0.97, note: 'Biểu thị hành động đã xảy ra/hoàn thành:「已经…了」tương đương trực tiếp「もう Vました」.' },
  { hskTempId: 'slide:hsk-2:liYuy:2', jlptTempId: 'yg:n5:18:165', kind: 'partial', score: 0.93, note: 'Điều kiện hoàn cảnh cho phép làm gì:「可以 + V」tương ứng「Vる ことができます」.' },
  { hskTempId: 'slide:hsk-2:GLwob:1', jlptTempId: 'yg:n4:44:316', kind: 'equivalent', score: 0.96, note: 'Mức độ vượt quá mong muốn ("quá..."):「太 + Adj + 了」tương đương trực tiếp「Adj + すぎます」.' },
  { hskTempId: 'slide:hsk-2:yzYhF:1', jlptTempId: 'yg:n4:31:249', kind: 'equivalent', score: 0.98, note: 'Trạng thái vẫn chưa thay đổi ("vẫn chưa"):「还没 + V」tương đương trực tiếp「まだ Vていません」.' },
  { hskTempId: 'slide:hsk-2:yzYhF:3', jlptTempId: 'yg:n4:27:220', kind: 'equivalent', score: 0.95, note: 'Khả năng khách quan đạt được hay không: bổ ngữ khả năng「V得/不 + 懂/见」tương ứng thể khả năng「～可能形」.' },
  { hskTempId: 'slide:hsk-2:3kPpM:1', jlptTempId: 'yg:n4:40:300', kind: 'partial', score: 0.90, note: 'Làm thử một chút / nhẹ nhàng:「V + 一下」gần sắc thái với「Vてみます」(làm thử xem sao).' },
  { hskTempId: 'slide:hsk-2:3kPpM:2', jlptTempId: 'yg:n4:40:300', kind: 'partial', score: 0.91, note: 'Lặp động từ đơn âm「看看 / 想一想」diễn tả làm thử/nhẹ nhàng, gần với「Vてみます」.' },
  { hskTempId: 'slide:hsk-2:dofrT:2', jlptTempId: 'yg:n5:4:34', kind: 'partial', score: 0.90, note: 'Khoảng cách giữa hai địa điểm:「A 离 B 远/近」tương ứng cách nêu mốc「A から B まで」.' },
  { hskTempId: 'slide:hsk-2:dofrT:3', jlptTempId: 'yg:n5:5:36', kind: 'partial', score: 0.91, note: 'Chỉ hướng di chuyển về phía nào:「往 + Hướng + V」tương ứng trợ từ chỉ hướng「Hướng へ V」.' },
  { hskTempId: 'slide:hsk-2:dofrT:4', jlptTempId: 'yg:n4:32:251', kind: 'equivalent', score: 0.94, note: 'Suy đoán sự việc sẽ xảy ra trong tương lai:「会₂」tương ứng với「～でしょう」.' },
  { hskTempId: 'slide:hsk-2:mJNdT:1', jlptTempId: 'yg:n4:32:250', kind: 'partial', score: 0.92, note: 'Khuyên nhủ nên làm điều tốt cho sức khỏe:「要 + V」tương ứng lời khuyên「Vた ほうがいいです」.' },
  { hskTempId: 'slide:hsk-2:jnB2e:1', jlptTempId: 'yg:n5:17:157', kind: 'equivalent', score: 0.98, note: 'Cầu khiến phủ định ("đừng làm…"):「别 + V」tương đương trực tiếp「Vないでください」.' },
  { hskTempId: 'slide:hsk-2:jnB2e:3', jlptTempId: 'yg:n5:14:133', kind: 'equivalent', score: 0.99, note: 'Hiện tại tiếp diễn:「在 / 正在 / 正 + V + 呢」tương đương trực tiếp「Vています」.' },
  { hskTempId: 'slide:hsk-2:74NZL:1', jlptTempId: 'yg:n5:11:114', kind: 'partial', score: 0.92, note: 'Bổ ngữ tần suất số lần:「去过一次 / 打了两次电话」tương ứng lượng từ số lần「～回 Vます」.' },
  { hskTempId: 'slide:hsk-2:74NZL:2', jlptTempId: 'yg:n4:38:291', kind: 'equivalent', score: 0.94, note: 'Câu chẻ nhấn mạnh chủ thể hành động quá khứ:「晚饭是妈妈做的」tương đương「晩ご飯を作ったのは母です」.' },
  { hskTempId: 'slide:hsk-2:74NZL:3', jlptTempId: 'yg:n5:12:122', kind: 'equivalent', score: 0.98, note: 'Danh từ hóa tính từ/định ngữ khi tỉnh lược danh từ:「红的 / 大的 / 男的」↔「赤いの / 大きいの」.' },
  { hskTempId: 'slide:hsk-2:hqCzT:1', jlptTempId: 'yg:n5:12:119', kind: 'equivalent', score: 0.98, note: 'So sánh hơn:「A 比 B + Tính từ」tương đương trực tiếp「A は B より + Tính từ」.' },
  { hskTempId: 'slide:hsk-2:0rYNz:2', jlptTempId: 'yg:n5:12:119', kind: 'partial', score: 0.94, note: 'So sánh hơn nhấn mạnh chênh lệch lớn:「A 比 B + Adj + 多了」tương ứng「A は B より ずっと Adj」.' },
  { hskTempId: 'slide:hsk-2:lUki9:1', jlptTempId: 'yg:n5:12:119', kind: 'partial', score: 0.93, note: 'So sánh hơn kèm số liệu cụ thể:「A 比 B + Adj + Số lượng」tương ứng「A は B より [Số lượng] Adj」.' },
  { hskTempId: 'slide:hsk-2:lUki9:2', jlptTempId: 'yg:n5:22:199', kind: 'contrast', score: 0.97, note: 'Định ngữ động từ/mệnh đề: cả hai đều đặt định ngữ TRƯỚC danh từ, nhưng tiếng Trung bắt buộc có「的」, tiếng Nhật nối trực tiếp thể thông thường + N.' },
  { hskTempId: 'slide:hsk-2:OjPNm:1', jlptTempId: 'yg:n5:17:157', kind: 'equivalent', score: 0.98, note: 'Cầu khiến phủ định khuyên ngăn:「不要……了」tương đương trực tiếp「Vないでください」.' },
  { hskTempId: 'slide:hsk-2:OjPNm:2', jlptTempId: 'yg:n4:48:331', kind: 'equivalent', score: 0.96, note: 'Câu sai khiến / bảo ai làm gì:「S + 让 + Người + V」tương đương thể sai khiến「S は Người に/を V(使役)」.' },
  { hskTempId: 'slide:hsk-2:OjPNm:3', jlptTempId: 'yg:n4:30:242', kind: 'partial', score: 0.91, note: 'Bổ sung thêm hành động/đồ vật ("ngoài ra còn"):「还₃」tương ứng cách nhấn mạnh bổ sung「…も…」.' },
  { hskTempId: 'slide:hsk-2:BWXeb:1', jlptTempId: 'yg:n4:30:234', kind: 'partial', score: 0.92, note: 'Trạng thái kết quả đang duy trì (门开着呢) / hành động đang diễn ra (正忙着呢) tương ứng「Vてあります / Vています」.' },
  { hskTempId: 'slide:hsk-2:BWXeb:3', jlptTempId: 'yg:n5:4:34', kind: 'equivalent', score: 0.98, note: 'Khoảng thời gian từ mốc A đến mốc B:「从 A 到 B」tương đương trực tiếp「A から B まで」.' },
  { hskTempId: 'slide:hsk-2:BwIvL:1', jlptTempId: 'yg:n5:9:95', kind: 'equivalent', score: 0.99, note: 'Từ để hỏi nguyên nhân ("tại sao"):「为什么」tương đương trực tiếp「どうして」.' },
  { hskTempId: 'slide:hsk-2:BwIvL:2', jlptTempId: 'yg:n4:38:288', kind: 'partial', score: 0.90, note: 'Đánh giá mức độ/cách thức thực hiện hành động:「唱得很好 / 说得太快」tương ứng「Vるのが 上手/速い です」.' },
  { hskTempId: 'slide:hsk-2:70hI0:1', jlptTempId: 'yg:n5:9:94', kind: 'equivalent', score: 0.98, note: 'Câu phức nhân quả ("vì… nên…"):「因为…，所以…」tương đương「…から、…」/「…ので、…」.' },
  { hskTempId: 'slide:hsk-2:70hI0:2', jlptTempId: 'yg:n5:8:77', kind: 'equivalent', score: 0.97, note: 'Câu phức chuyển ngoặt ("tuy… nhưng…"):「虽然…，但是…」tương đương「…が、…」.' },
  { hskTempId: 'slide:hsk-2:8OPs0:2', jlptTempId: 'yg:n4:46:323', kind: 'equivalent', score: 0.95, note: 'Hành động sắp sửa xảy ra ngay trước mắt:「就要/快要……了」tương ứng「Vるところです / もうすぐ Vます」.' },
  { hskTempId: 'slide:hsk-2:8OPs0:3', jlptTempId: 'yg:n5:4:34', kind: 'equivalent', score: 0.98, note: 'Khoảng cách không gian từ địa điểm A đến B:「从 A 到 B」tương đương trực tiếp「A から B まで」.' },
  { hskTempId: 'slide:hsk-2:Grz5K:1', jlptTempId: 'yg:n5:19:174', kind: 'partial', score: 0.90, note: 'Tổng ôn hệ thống trợ từ động thái HSK 2 (过/着/正在) đối chiếu với「Vたことがある / Vています」.' },
  { hskTempId: 'slide:hsk-2:Grz5K:3', jlptTempId: 'yg:n5:12:119', kind: 'partial', score: 0.90, note: 'Tổng ôn so sánh「比」, câu phức「因为…所以… / 虽然…但是…」và sai khiến「让」đối chiếu khung N5–N4.' },
  // HSK 3 (Part I) — extracted from Coursera video lecture slides (M1–M6, 30 lectures)
  { hskTempId: 'slide:hsk-3:pAh3B:1', jlptTempId: 'yg:n4:28:222', kind: 'equivalent', score: 0.99, note: 'Cùng chủ ngữ làm song song 2 hành động:「(一)边 V1 (一)边 V2」tương đương trực tiếp「V1(ます)ながら V2」.' },
  { hskTempId: 'slide:hsk-3:pAh3B:2', jlptTempId: 'yg:n5:18:168', kind: 'equivalent', score: 0.97, note: 'Mốc thời gian trước một hành động/thời điểm:「[Mốc/V] + 以前」tương đương trực tiếp「Vる / Nの + まえに」.' },
  { hskTempId: 'slide:hsk-3:pAh3B:3', jlptTempId: 'yg:n5:12:119', kind: 'contrast', score: 0.90, note: 'So sánh ngang bằng「A 跟 B (不)一样」đối chiếu với cấu trúc so sánh hơn「A は B より」trong N5.' },
  { hskTempId: 'slide:hsk-3:2wpTT:1', jlptTempId: 'yg:n4:38:291', kind: 'partial', score: 0.93, note: 'Câu chẻ nhấn mạnh thời gian/địa điểm/cách thức của sự việc quá khứ:「是…的」tương ứng「…のは N です」.' },
  { hskTempId: 'slide:hsk-3:2wpTT:2', jlptTempId: 'yg:n4:29:228', kind: 'equivalent', score: 0.95, note: 'Trạng thái duy trì do động tác để lại (拿着/穿着/带着):「V + 着」tương đương「Vています」(trạng thái tiếp diễn).' },
  { hskTempId: 'slide:hsk-3:AvgjT:1', jlptTempId: 'yg:n5:6:55', kind: 'equivalent', score: 0.95, note: 'Đại từ nghi vấn trong câu phủ định chỉ phủ định toàn bộ:「没 + (V) + 什么」↔「なにも + Vません」.' },
  { hskTempId: 'slide:hsk-3:AvgjT:2', jlptTempId: 'yg:n5:25:212', kind: 'equivalent', score: 0.97, note: 'Câu điều kiện giả thiết ("nếu… thì…"):「如果…，就…」tương đương trực tiếp「…たら、…」.' },
  { hskTempId: 'slide:hsk-3:qyKve:1', jlptTempId: 'yg:n4:28:224', kind: 'equivalent', score: 0.96, note: 'Liệt kê song song hai đặc điểm/trạng thái cùng sắc thái:「又 A 又 B」tương đương「Aし、Bし」.' },
  { hskTempId: 'slide:hsk-3:qyKve:2', jlptTempId: 'yg:n4:35:272', kind: 'equivalent', score: 0.98, note: 'Tăng tiến tỷ lệ thuận ("càng… càng…"):「越 A 越 B」tương đương trực tiếp「Aば Aほど B」.' },
  { hskTempId: 'slide:hsk-3:WZw2V:1', jlptTempId: 'yg:n5:9:93', kind: 'equivalent', score: 0.96, note: 'Phủ định giảm nhẹ mức độ ("không… lắm"):「不怎么 + V/Adj」tương đương「あまり〜ない」.' },
  { hskTempId: 'slide:hsk-3:WZw2V:2', jlptTempId: 'yg:n4:30:242', kind: 'partial', score: 0.91, note: 'Bổ sung thêm đối tượng cùng loại ("ngoài A ra còn B"):「除了 A，还/也 B」tương ứng cách nhấn mạnh bổ sung「…も…」.' },
  { hskTempId: 'slide:hsk-3:furlc:1', jlptTempId: 'yg:n4:30:238', kind: 'partial', score: 0.89, note: 'Bổ ngữ xu hướng「V + 下来」mang nghĩa lưu giữ/ghi lại (写下来) gần sắc thái chuẩn bị lưu giữ của「Vておきます」.' },
  { hskTempId: 'slide:hsk-3:DM5YH:1', jlptTempId: 'yg:n4:34:261', kind: 'partial', score: 0.93, note: 'Hành động dựa trên cơ sở/tiêu chí cho trước ("căn cứ vào"):「根据…」tương ứng「…とおりに」.' },
  { hskTempId: 'slide:hsk-3:DM5YH:2', jlptTempId: 'yg:n4:43:312', kind: 'partial', score: 0.93, note: 'Đánh giá cảm quan từ bề ngoài (看起来很漂亮):「V + 起来 + Adj」gần với「〜そうです」(trông có vẻ…).' },
  { hskTempId: 'slide:hsk-3:Okn3A:1', jlptTempId: 'yg:n4:46:327', kind: 'equivalent', score: 0.98, note: 'Suy đoán hợp lý dựa trên tình huống ("chắc hẳn là"):「应该」tương đương trực tiếp「…はずです」.' },
  { hskTempId: 'slide:hsk-3:5zbMS:1', jlptTempId: 'yg:n5:5:36', kind: 'partial', score: 0.90, note: 'Giới từ chỉ hướng/đối tượng tiếp nhận hành động (向经理请假 / 向家人问好) tương ứng trợ từ hướng「へ / に」.' },
  { hskTempId: 'slide:hsk-3:hv4Af:1', jlptTempId: 'yg:n5:8:77', kind: 'partial', score: 0.91, note: 'Chuyển ngoặt nhẹ nêu một điểm hạn chế sau lời khen ("mỗi tội…"):「…，就是…」tương ứng「…が、…」.' },
  { hskTempId: 'slide:hsk-3:hv4Af:2', jlptTempId: 'yg:n4:35:268', kind: 'contrast', score: 0.91, note: 'Điều kiện duy nhất bắt buộc ("chỉ có… mới…"):「只有…才…」mạnh hơn thể điều kiện thông thường「…ば、…」.' },
  { hskTempId: 'slide:hsk-3:niTHp:1', jlptTempId: 'yg:n4:30:241', kind: 'partial', score: 0.90, note: 'Lựa chọn phương án trong câu trần thuật:「A 或者 B」tương ứng cách liệt kê lựa chọn「A とか B / A か B」.' },
  { hskTempId: 'slide:hsk-3:niTHp:2', jlptTempId: 'yg:n4:45:322', kind: 'contrast', score: 0.89, note: 'Phó từ「才」nhấn mạnh sự việc xảy ra MUỘN hơn kỳ vọng (11点才起床), tương phản sắc thái bất mãn/muộn màng trong ngữ cảnh「のに / やっと」.' },
  { hskTempId: 'slide:hsk-3:niTHp:3', jlptTempId: 'yg:n5:16:152', kind: 'equivalent', score: 0.97, note: 'Trình tự trước sau giữa hai hành động:「先 V1，然后 V2」tương đương trực tiếp「V1てから、V2」.' },
  { hskTempId: 'slide:hsk-3:O6Gxb:1', jlptTempId: 'yg:n5:12:119', kind: 'partial', score: 0.94, note: 'So sánh tăng bậc ("càng… hơn nữa"):「(A 比 B) 更 + Adj」tương ứng「A は B より もっと Adj」.' },
  { hskTempId: 'slide:hsk-3:O6Gxb:2', jlptTempId: 'yg:n4:32:250', kind: 'partial', score: 0.92, note: 'Lời khuyên/nghĩa vụ nên làm gì:「(不)应该 + V」tương ứng lời khuyên「Vた/Vない ほうがいいです」.' },
  { hskTempId: 'slide:hsk-3:68ucw:2', jlptTempId: 'yg:n5:11:115', kind: 'equivalent', score: 0.98, note: 'Giới hạn phạm vi ("chỉ"): phó từ「只 (zhǐ)」trước động từ tương đương trực tiếp trợ từ「だけ」.' },
  { hskTempId: 'slide:hsk-3:6Jla9:2', jlptTempId: 'yg:n5:5:36', kind: 'partial', score: 0.91, note: 'Chỉ đường theo phương hướng di chuyển:「向 + 东/西/南/北 + 走」tương ứng「Hướng へ 行きます」.' },
  { hskTempId: 'slide:hsk-3:Da3TH:1', jlptTempId: 'yg:n5:11:115', kind: 'partial', score: 0.91, note: '「才」chỉ số lượng ít/mức độ thấp (才200元 / 才4岁) tương ứng giới hạn số lượng「〜だけ」.' },
  { hskTempId: 'slide:hsk-3:Da3TH:3', jlptTempId: 'yg:n5:9:93', kind: 'equivalent', score: 0.98, note: 'Phủ định hoàn toàn ("chút nào cũng không"):「一点儿都/也 + 不/没…」tương đương trực tiếp「ぜんぜん〜ない」.' },
  { hskTempId: 'slide:hsk-3:B9DYz:1', jlptTempId: 'yg:n4:42:308', kind: 'equivalent', score: 0.99, note: 'Mục đích trực tiếp ("để / vì"):「为了 + Mục đích」tương đương trực tiếp「Vる / Nの + ために」.' },
  { hskTempId: 'slide:hsk-3:B9DYz:2', jlptTempId: 'yg:n5:8:71', kind: 'contrast', score: 0.91, note: 'Biến tính từ thành trạng ngữ bổ nghĩa động từ: tiếng Trung thêm「地 (de)」(努力地复习), tiếng Nhật biến đổi đuôi tính từ「Aい→く / Aな→に」.' },
  { hskTempId: 'slide:hsk-3:bHZvj:1', jlptTempId: 'yg:n4:47:329', kind: 'equivalent', score: 0.95, note: 'So sánh ví von ("giống hệt như"):「A (就)像 B 一样」tương đương「B のようです」.' },
  { hskTempId: 'slide:hsk-3:PEvDF:1', jlptTempId: 'yg:n4:36:274', kind: 'partial', score: 0.92, note: 'Biến đổi tăng dần theo thời gian:「越来越 + Adj/VP」tương ứng với「だんだん〜なります / Vるようになります」.' },
  { hskTempId: 'slide:hsk-3:LTs1n:2', jlptTempId: 'yg:n4:30:240', kind: 'partial', score: 0.91, note: 'Trạng thái vẫn giữ nguyên chưa đổi ("vẫn còn"): phó từ「还是」tương ứng「まだ〜」.' },
  { hskTempId: 'slide:hsk-3:ZK3jw:1', jlptTempId: 'yg:n4:46:325', kind: 'partial', score: 0.93, note: 'Mốc thời gian vừa mới xảy ra lúc nãy:「刚才」tương ứng sắc thái vừa kết thúc của「Vたところです」.' },
  { hskTempId: 'slide:hsk-3:nIgUA:1', jlptTempId: 'yg:n5:2:19', kind: 'equivalent', score: 0.98, note: 'Câu hỏi lựa chọn hai phương án:「(是) A 还是 B？」tương đương trực tiếp「A ですか、B ですか。」.' },
  { hskTempId: 'slide:hsk-3:4q8fU:1', jlptTempId: 'yg:n4:28:222', kind: 'partial', score: 0.93, note: 'Tư thế/trạng thái V1 đi kèm hành động chính V2 (站着看书):「V1 + 着 + V2」tương ứng「V1(ます)ながら V2」.' },
  { hskTempId: 'slide:hsk-3:4q8fU:2', jlptTempId: 'yg:n5:21:194', kind: 'partial', score: 0.90, note: 'Câu hỏi tu từ khẳng định ("chẳng phải… sao?"):「不是…吗？」gần sắc thái xác nhận của「…でしょう？」.' },
  { hskTempId: 'slide:hsk-3:uvjm5:1', jlptTempId: 'yg:n4:40:300', kind: 'partial', score: 0.89, note: 'Lặp động từ ly hợp「AAB」(聊聊天儿 / 唱唱歌) diễn tả làm một chút nhẹ nhàng, gần sắc thái「Vてみます」.' },
  { hskTempId: 'slide:hsk-3:uvjm5:3', jlptTempId: 'yg:n5:23:204', kind: 'equivalent', score: 0.95, note: 'Hai sự việc nối tiếp tức thì ("vừa… là… / hễ… thì…"):「一 V1 就 V2」tương đương「V1ると、V2」.' },
  { hskTempId: 'slide:hsk-3:Etmfp:1', jlptTempId: 'yg:n5:6:48', kind: 'contrast', score: 0.94, note: 'Câu chữ「把」đưa tân ngữ lên TRƯỚC động từ (S 把 O V + R), trùng trật tự SOV「S は O を V」của tiếng Nhật nhưng bắt buộc có thành phần chỉ kết quả/vị trí.' },
  { hskTempId: 'slide:hsk-3:Etmfp:2', jlptTempId: 'yg:n5:10:98', kind: 'equivalent', score: 0.99, note: 'Câu tồn hiện chỉ sự tồn tại ở một địa điểm:「Location + 有 + Object」tương đương trực tiếp「N(đđ) に N1 が あります/います」.' },
  { hskTempId: 'slide:hsk-3:d3ogJ:1', jlptTempId: 'yg:n4:28:224', kind: 'partial', score: 0.92, note: 'Câu phức tăng tiến ("không những… mà còn…"):「不但…，而且…」tương ứng liệt kê bổ sung「〜し、〜し」.' },
  { hskTempId: 'slide:hsk-3:d3ogJ:2', jlptTempId: 'yg:n5:11:115', kind: 'partial', score: 0.91, note: 'Giới hạn khả năng/lựa chọn duy nhất ("chỉ có thể"):「只能 + V」tương ứng「〜だけ (Vるしかない)」.' },
  { hskTempId: 'slide:hsk-3:vnMPJ:1', jlptTempId: 'yg:n5:6:55', kind: 'contrast', score: 0.90, note: 'Đại từ nghi vấn +「都」bao quát toàn bộ khẳng định (什么都能查到), đối lập với chiều phủ định hoàn toàn「なにも〜ない」.' },
  { hskTempId: 'slide:hsk-3:vnMPJ:2', jlptTempId: 'yg:n4:46:323', kind: 'partial', score: 0.93, note: 'Hành động sắp diễn ra ngay lập tức:「马上 + V + 了」tương ứng「これから Vるところです」.' },
  { hskTempId: 'slide:hsk-3:fEeeU:2', jlptTempId: 'yg:n4:32:250', kind: 'equivalent', score: 0.96, note: 'Khuyên nhủ/chọn phương án tốt hơn sau khi cân nhắc ("vẫn nên…"):「还是…(吧)」tương đương「Vた ほうがいいです」.' },
  { hskTempId: 'slide:hsk-3:fEeeU:3', jlptTempId: 'yg:n4:37:281', kind: 'equivalent', score: 0.99, note: 'Câu bị động có tác nhân:「Subj. + 被 + Agent + V + ...」tương đương trực tiếp「N1 は N2 に V(受身形)」.' },
  { hskTempId: 'slide:hsk-3:j7VlQ:1', jlptTempId: 'yg:n4:37:279', kind: 'partial', score: 0.91, note: 'Tổng ôn 3 mẫu câu trọng tâm HSK 3 (把 / Location 有 O / 被) đối chiếu với thể bị động「〜受身形」và câu tồn tại N5–N4.' },
  // HSK 3 (Part II) — extracted from Coursera video lecture slides (Week 1–4, 21 lectures)
  { hskTempId: 'slide:hsk-3-part2:D5IJt:1', jlptTempId: 'yg:n5:11:108', kind: 'partial', score: 0.91, note: 'Chiến lược nhận diện nhanh lượng từ cố định (刻/双/角) trong đề Đọc HSK 3 tương ứng hệ thống lượng từ tiếng Nhật.' },
  { hskTempId: 'slide:hsk-3-part2:VHb2d:1', jlptTempId: 'yg:n5:8:77', kind: 'partial', score: 0.92, note: 'Đọc hiểu đoạn ngắn dựa vào liên từ chuyển ý「虽然…但是…」tương ứng mệnh đề chuyển ngoặt「…が、…」.' },
  { hskTempId: 'slide:hsk-3-part2:3rj9i:1', jlptTempId: 'yg:n5:10:98', kind: 'partial', score: 0.91, note: 'Ôn trật tự câu tồn hiện「河上有一条小船」và câu nhấn mạnh「是…的」tương ứng「N(đđ) に N1 が あります」.' },
  { hskTempId: 'slide:hsk-3-part2:UqvZb:1', jlptTempId: 'yg:n5:1:6', kind: 'equivalent', score: 0.95, note: 'Hệ thống 9 nhóm từ để hỏi trong Nghe HSK 3 (什么/谁/哪/什么时候/哪儿/为什么/怎么/多少) đối chiếu trực tiếp câu hỏi có từ để hỏi N5.' },
  { hskTempId: 'slide:hsk-3-part2:QJpKX:1', jlptTempId: 'yg:n4:37:279', kind: 'partial', score: 0.93, note: 'Nhận diện nhanh giới từ bị động「被」và xử trí「把」trong bài điền từ đối chiếu thể bị động「〜受身形」.' },
  { hskTempId: 'slide:hsk-3-part2:7fu7N:1', jlptTempId: 'yg:n5:8:71', kind: 'contrast', score: 0.91, note: 'Phân biệt trạng ngữ trước động từ「高兴地笑了」và bổ ngữ sau động từ「变得越来越好了」, đối chiếu cách chia trạng từ tính từ tiếng Nhật (Aい→く / Aな→に).' },
  { hskTempId: 'slide:hsk-3-part2:V9QTL:1', jlptTempId: 'yg:n4:47:329', kind: 'partial', score: 0.91, note: 'Nhận diện phép ví von「月亮就像一个白色的大盘子」trong bài nghe Đúng/Sai tương ứng「…のようです」.' },
  { hskTempId: 'slide:hsk-3-part2:fu66g:1', jlptTempId: 'yg:n5:4:33', kind: 'partial', score: 0.90, note: 'Bẫy đọc giờ kém「差一刻十点 = 9:45」và hỏi thời điểm đối chiếu cấu trúc nói giờ「何時(に)」.' },
  { hskTempId: 'slide:hsk-3-part2:8zJoQ:1', jlptTempId: 'yg:n4:30:242', kind: 'partial', score: 0.91, note: 'Đọc nhanh ý mở rộng sau「除了…，还…」trong Đọc Phần 3 tương ứng cách bổ sung「…も…」.' },
  { hskTempId: 'slide:hsk-3-part2:l5G2t:1', jlptTempId: 'yg:n5:5:45', kind: 'partial', score: 0.92, note: 'Trật tự động từ ly hợp đối xứng「和/跟 + người + 见面/聊天儿/结婚」tương ứng「Người と + V」.' },
  { hskTempId: 'slide:hsk-3-part2:v079j:1', jlptTempId: 'yg:n4:38:291', kind: 'partial', score: 0.93, note: 'Tổng ôn câu nhấn mạnh「是……的」(李小姐的头发是黑色的 / 他是从美国来的) đối chiếu câu chẻ「…のは N です」.' },
  // HSK 4 — extracted from Coursera video lecture slides (Week 1–6, 30 core lectures)
  { hskTempId: 'slide:hsk-4:QsUT8:1', jlptTempId: 'yg:n4:46:327', kind: 'partial', score: 0.91, note: 'Khẳng định suy đoán chắc chắn có cơ sở:「肯定 + V/Adj」tương ứng「…はずです」.' },
  { hskTempId: 'slide:hsk-4:QsUT8:2', jlptTempId: 'yg:n4:30:238', kind: 'partial', score: 0.90, note: 'Thực hiện chuẩn bị trước thời điểm dự kiến:「提前 + V」gần chức năng với「Vておきます」.' },
  { hskTempId: 'slide:hsk-4:QsUT8:3', jlptTempId: 'yg:n4:34:261', kind: 'equivalent', score: 0.97, note: 'Làm theo quy định, yêu cầu hoặc chỉ dẫn:「按照 + N + V」tương đương trực tiếp「N のとおりに V」.' },
  { hskTempId: 'slide:hsk-4:KcDws:2', jlptTempId: 'yg:n4:28:226', kind: 'equivalent', score: 0.95, note: 'Nối nguyên nhân – kết quả khách quan:「…，因此…」tương đương「…それで、…」.' },
  { hskTempId: 'slide:hsk-4:KcDws:3', jlptTempId: 'yg:n5:8:77', kind: 'equivalent', score: 0.95, note: 'Chuyển ý nhẹ bổ sung hoặc hạn chế vế trước:「…，不过…」tương ứng「…が、…」.' },
  { hskTempId: 'slide:hsk-4:0NMND:2', jlptTempId: 'yg:n5:8:78', kind: 'equivalent', score: 0.94, note: 'Nối bổ sung hai đặc điểm hoặc hành động cùng chiều:「…，并且…」tương ứng「…そして…」.' },
  { hskTempId: 'slide:hsk-4:0NMND:4', jlptTempId: 'yg:n4:32:252', kind: 'partial', score: 0.92, note: 'Phỏng đoán khả năng xấu không mong muốn ("e rằng"):「恐怕…」tương ứng sắc thái lo ngại của「…かもしれません」.' },
  { hskTempId: 'slide:hsk-4:jbWr4:1', jlptTempId: 'yg:n5:25:216', kind: 'equivalent', score: 0.95, note: 'Cấu trúc vô điều kiện không phụ thuộc lựa chọn:「无论 (A还是B)，都…」tương ứng「…ても、…」.' },
  { hskTempId: 'slide:hsk-4:jbWr4:3', jlptTempId: 'yg:n5:11:112', kind: 'equivalent', score: 0.98, note: 'Đặt sau cụm số lượng/thời gian để ước lượng ("khoảng"):「Số từ + 左右」tương đương trực tiếp「Số lượng + ぐらい / くらい」.' },
  { hskTempId: 'slide:hsk-4:DPAdI:4', jlptTempId: 'yg:n5:11:108', kind: 'partial', score: 0.90, note: 'Lượng từ chuyên biệt cho sự kiện, phim ảnh, thi đấu (一场电影/球赛) đối chiếu hệ thống lượng từ tiếng Nhật.' },
  { hskTempId: 'slide:hsk-4:WReGk:4', jlptTempId: 'yg:n5:11:108', kind: 'equivalent', score: 0.97, note: 'Cùng dùng lượng từ「台 (tái / だい)」cho máy móc, thiết bị điện tử (买一台洗衣机 ↔ 洗濯機1台).' },
  { hskTempId: 'slide:hsk-4:3yoGP:2', jlptTempId: 'yg:n4:28:224', kind: 'partial', score: 0.92, note: 'Liệt kê bổ sung nhiều đặc điểm/lý do tăng tiến:「不仅…，而且/还…」tương ứng với「〜し、〜し」.' },
  { hskTempId: 'slide:hsk-4:xbi9u:2', jlptTempId: 'yg:n4:48:330', kind: 'equivalent', score: 0.96, note: 'Câu sai khiến biểu thị nguyên nhân/tác nhân khiến ai đó thay đổi:「使 + sb. + V」tương ứng thể sai khiến「〜させる」.' },
  { hskTempId: 'slide:hsk-4:xbi9u:3', jlptTempId: 'yg:n5:16:149', kind: 'partial', score: 0.91, note: 'Liên từ đối chiếu hai vế tương phản:「…，而…」tương ứng「…が、…」khi đặt hai mặt đối lập cạnh nhau.' },
  { hskTempId: 'slide:hsk-4:xbi9u:4', jlptTempId: 'yg:n5:9:93', kind: 'equivalent', score: 0.94, note: 'Phó từ mức độ cao trong khẩu ngữ (挺高/挺适合) đối chiếu nhóm phó từ mức độ N5 (とても/かなり).' },
  { hskTempId: 'slide:hsk-4:Uxc0a:2', jlptTempId: 'yg:n5:25:212', kind: 'equivalent', score: 0.96, note: 'Liên từ điều kiện giả thiết khẩu ngữ ("nếu"):「要是…，就…」tương đương trực tiếp「…たら、…」.' },
  { hskTempId: 'slide:hsk-4:Uxc0a:3', jlptTempId: 'yg:n4:29:229', kind: 'partial', score: 0.92, note: 'Bổ ngữ kết quả biểu thị tiêu hao hết hoặc loại bỏ hoàn toàn (吃掉/用掉/输掉) tương ứng sắc thái hoàn tất「Vてしまいました」.' },
  { hskTempId: 'slide:hsk-4:hNNIh:1', jlptTempId: 'yg:n4:46:326', kind: 'equivalent', score: 0.96, note: 'Hành động vừa mới xảy ra không lâu trước thời điểm nói:「刚(刚) + V」tương đương「Vた ばかりです」.' },
  { hskTempId: 'slide:hsk-4:QZ4t8:1', jlptTempId: 'yg:n5:23:202', kind: 'equivalent', score: 0.98, note: 'Mệnh đề thời gian ("khi / lúc…"):「当…的时候」tương đương trực tiếp「…とき」.' },
  { hskTempId: 'slide:hsk-4:QZ4t8:2', jlptTempId: 'yg:n4:45:322', kind: 'partial', score: 0.93, note: 'Nhượng bộ tương phản giữa điều kiện và kết quả:「尽管…，可是/但是…」tương ứng「…のに」khi nhấn mạnh kết quả ngược mong đợi.' },
  { hskTempId: 'slide:hsk-4:oNwgq:1', jlptTempId: 'yg:n4:45:322', kind: 'partial', score: 0.92, note: 'Phó từ chuyển ngoặt nhấn mạnh hành động trái ngược kỳ vọng:「…，却…」tương ứng sắc thái nghịch lý của「…のに」.' },
  { hskTempId: 'slide:hsk-4:oNwgq:3', jlptTempId: 'yg:n5:25:216', kind: 'equivalent', score: 0.95, note: 'Mệnh đề vô điều kiện khẩu ngữ ("bất kể… đều…"):「不管…，都…」tương đương「…ても、…」.' },
  { hskTempId: 'slide:hsk-4:vrChQ:2', jlptTempId: 'yg:n5:17:157', kind: 'partial', score: 0.91, note: 'Lời căn dặn, cấm đoán nhấn mạnh khẩn thiết:「千万不要/别 + V」tương ứng dạng nhấn mạnh của「絶対に Vないでください」.' },
  { hskTempId: 'slide:hsk-4:JONVm:1', jlptTempId: 'yg:n4:32:250', kind: 'equivalent', score: 0.98, note: 'Lời khuyên tối ưu ("tốt nhất nên…"):「最好 + V」tương đương trực tiếp「Vた ほうがいいです」.' },
  { hskTempId: 'slide:hsk-4:JONVm:3', jlptTempId: 'yg:n5:25:216', kind: 'equivalent', score: 0.97, note: 'Câu nhượng bộ giả định ("cho dù… cũng…"):「即使…，也…」tương đương trực tiếp「たとえ…ても、…」.' },
  { hskTempId: 'slide:hsk-4:Gk3ML:3', jlptTempId: 'yg:n4:30:241', kind: 'equivalent', score: 0.94, note: 'Liệt kê ví dụ không đầy đủ mang tính minh họa:「比如 A、B 等等/什么的」tương ứng「A とか B とか」.' },
  { hskTempId: 'slide:hsk-4:biF9F:1', jlptTempId: 'yg:n5:12:119', kind: 'partial', score: 0.91, note: 'Đặt đối tượng đối chiếu ở đầu câu:「同 A 相比，B…」tương ứng so sánh dùng「A より B のほうが…」.' },
  { hskTempId: 'slide:hsk-4:biF9F:2', jlptTempId: 'yg:n4:30:242', kind: 'partial', score: 0.91, note: 'Nhấn mạnh trường hợp cực điểm ngoài dự đoán:「(甚至)连 N 都/也…」tương ứng sắc thái cực trị của「N も」.' },
  { hskTempId: 'slide:hsk-4:EdQrG:1', jlptTempId: 'yg:n4:35:268', kind: 'equivalent', score: 0.95, note: 'Điều kiện đủ dẫn tới kết quả tất yếu ("chỉ cần… thì…"):「只要…，就…」tương đương thể điều kiện「…ば、…」.' },
  { hskTempId: 'slide:hsk-4:EdQrG:2', jlptTempId: 'yg:n4:37:281', kind: 'partial', score: 0.92, note: 'Câu bị động có tác nhân「被路过的经理看见了」tương đương trực tiếp「N1 は N2 に V(受身形)」.' },
  { hskTempId: 'slide:hsk-4:iFPLQ:1', jlptTempId: 'yg:n4:35:272', kind: 'equivalent', score: 0.98, note: 'Biến đổi tỉ lệ thuận ("càng… càng…"):「越 A，越 B」tương đương trực tiếp「…ば…ほど」.' },
  { hskTempId: 'slide:hsk-4:RVPrq:1', jlptTempId: 'yg:n4:40:299', kind: 'equivalent', score: 0.98, note: 'Mệnh đề nghi vấn gián tiếp ("có… hay không"):「是否…」tương đương trực tiếp「…かどうか」.' },
  { hskTempId: 'slide:hsk-4:Vwmd4:4', jlptTempId: 'yg:n5:8:77', kind: 'partial', score: 0.92, note: 'Liên từ chuyển ngoặt văn viết trang trọng ("tuy nhiên"):「…，然而…」tương ứng「…が、…」.' },
  { hskTempId: 'slide:hsk-4:CYLrz:1', jlptTempId: 'yg:n4:39:296', kind: 'partial', score: 0.92, note: 'Nguyên nhân khách quan dẫn tới hệ quả bắt buộc:「由于…」tương đương「…ので」khi giải thích lý do trang trọng.' },
  { hskTempId: 'slide:hsk-4:7chb9:1', jlptTempId: 'yg:n4:37:281', kind: 'equivalent', score: 0.96, note: 'Câu bị động trực tiếp「被老师批评了 / 受到了老师的表扬」tương đương「先生に叱られた / 褒められた」.' },
  { hskTempId: 'slide:hsk-4:Oq7vF:1', jlptTempId: 'yg:n4:35:271', kind: 'partial', score: 0.92, note: 'Dựa trên tiền đề đã xác định để suy luận/đề xuất:「既然…，(那)就…」gần chức năng với「N/thông thường + なら」.' },
  { hskTempId: 'slide:hsk-4:Oq7vF:2', jlptTempId: 'yg:n4:32:252', kind: 'equivalent', score: 0.97, note: 'Phỏng đoán khả năng chưa chắc chắn ("có lẽ"):「也许…」tương đương trực tiếp「…かもしれません」.' },
  { hskTempId: 'slide:hsk-4:Oq7vF:3', jlptTempId: 'yg:n5:17:158', kind: 'equivalent', score: 0.96, note: 'Động từ năng nguyện biểu thị nghĩa vụ/sự cần thiết:「得 (děi) + V」tương đương「Vなければなりません」.' },
  { hskTempId: 'slide:hsk-4:u6ty8:2', jlptTempId: 'yg:n4:33:258', kind: 'equivalent', score: 0.96, note: 'Giải thích định nghĩa khái niệm/từ ngữ:「A 指(的是) B」tương đương trực tiếp「A は B という意味です」.' },
  { hskTempId: 'slide:hsk-4:PpTBl:2', jlptTempId: 'yg:n5:23:204', kind: 'equivalent', score: 0.96, note: 'Phản ứng tất yếu xảy ra ngay sau hành động ("hễ… là…"):「一说话就脸红」tương đương「Vると、…」.' },
  { hskTempId: 'slide:hsk-4:o5WxJ:2', jlptTempId: 'yg:n4:28:226', kind: 'equivalent', score: 0.95, note: 'Nối tiếp tự nhiên từ nguyên nhân sang hành động kế tiếp ("thế là"):「…，于是…」tương đương「…それで、…」.' },
  // HSK 4 (Part II) — test-strategy & exam walkthrough lectures (Week 7–10, 16 lectures)
  { hskTempId: 'slide:hsk-4:l0ZqA:1', jlptTempId: 'yg:n5:16:149', kind: 'partial', score: 0.92, note: 'Nhượng bộ thừa nhận rồi chuyển ý trong hội thoại:「冷是冷，可是…」tương ứng nối tính từ tương phản「A1 ですが、A2 です」.' },
  { hskTempId: 'slide:hsk-4:dKUjk:2', jlptTempId: 'yg:n4:32:250', kind: 'equivalent', score: 0.98, note: 'Ôn lời khuyên tối ưu trong Đọc Phần 1:「最好早点儿出发」tương đương trực tiếp「Vた ほうがいいです」.' },
  { hskTempId: 'slide:hsk-4:Kizy4:1', jlptTempId: 'yg:n4:35:268', kind: 'partial', score: 0.92, note: 'Bẫy điều kiện đủ trong Nghe Phần 1:「只要拿的东西不多，我就不坐电梯」tương ứng thể điều kiện「…ば、…」.' },
  { hskTempId: 'slide:hsk-4:axLwJ:1', jlptTempId: 'yg:n4:32:250', kind: 'partial', score: 0.92, note: 'Đề xuất phương án tốt hơn sau khi cân nhắc:「我们还是坐地铁吧」gần sắc thái khuyên nhủ của「…ほうがいいです」.' },
  { hskTempId: 'slide:hsk-4:EctAY:1', jlptTempId: 'yg:n5:25:212', kind: 'partial', score: 0.92, note: 'Cụm điều kiện khẩu ngữ「可以的话，…」tương ứng mệnh đề điều kiện giả thiết「…たら、…」.' },
  { hskTempId: 'slide:hsk-4:UooCE:1', jlptTempId: 'yg:n4:27:220', kind: 'partial', score: 0.90, note: 'Bổ ngữ khả năng phủ định cố định trạng thái「坐不住」đối chiếu với phủ định thể khả năng「〜可能形」.' },
  { hskTempId: 'slide:hsk-4:RUIuI:1', jlptTempId: 'yg:n4:37:279', kind: 'partial', score: 0.90, note: 'Cấu trúc bị động/tiếp nhận phổ biến trong Viết Phần 1「很受欢迎」đối chiếu với thể bị động「〜受身形」.' },
  { hskTempId: 'slide:hsk-4:BjHPU:1', jlptTempId: 'yg:n5:12:119', kind: 'partial', score: 0.91, note: 'Sắp xếp câu so sánh mở rộng「考生的数量比去年增长了5倍」đối chiếu cấu trúc so sánh hơn「A は B より…」.' },
  { hskTempId: 'slide:hsk-4:BjHPU:2', jlptTempId: 'yg:n4:40:300', kind: 'partial', score: 0.92, note: 'Láy động từ gợi ý làm thử ở Viết Phần 2「你尝尝这个蛋糕吧」tương ứng「Vてみます」.' },
  // HSK 5 (Part I — 汉语知识与技能, Modules 1–8, 40 slide-extracted lectures)
  { hskTempId: 'slide:chinese-for-hsk5:V9HBX:1', jlptTempId: 'yg:n4:34:261', kind: 'partial', score: 0.93, note: 'Làm theo chỉ dẫn hoặc mẫu có sẵn:「按照这张名片上的公司名称开」tương ứng「N のとおりに V」.' },
  { hskTempId: 'slide:chinese-for-hsk5:GprY8:1', jlptTempId: 'yg:n5:4:34', kind: 'partial', score: 0.90, note: 'Khoảng thời gian kéo dài từ một mốc quá khứ đến hiện tại:「多年以来 / 有史以来」đối chiếu khung mốc thời gian「…から（今まで）」.' },
  { hskTempId: 'slide:chinese-for-hsk5:GprY8:5', jlptTempId: 'yg:n5:6:55', kind: 'partial', score: 0.92, note: 'Phó từ nhấn mạnh phủ định tuyệt đối:「根本记不住 / 根本没告诉过」đối chiếu phủ định hoàn toàn trong tiếng Nhật.' },
  { hskTempId: 'slide:chinese-for-hsk5:GprY8:6', jlptTempId: 'yg:n5:23:204', kind: 'partial', score: 0.91, note: 'Phó từ văn viết「便」(tương đương 就) nối hành động xảy ra ngay sau tình huống trước:「看到有老人上车，他便站起来让座」tương ứng「Vると、…」.' },
  { hskTempId: 'slide:chinese-for-hsk5:jCCUz:7', jlptTempId: 'yg:n4:33:256', kind: 'equivalent', score: 0.95, note: 'Phó từ văn viết cấm đoán trên biển báo công cộng:「请勿抽烟 / 请勿拍照」tương đương thể cấm đoán biển báo「〜禁止形 (Vるな)」.' },
  { hskTempId: 'slide:chinese-for-hsk5:a0Fh3:1', jlptTempId: 'yg:n5:5:36', kind: 'partial', score: 0.91, note: 'Giới từ chỉ phương hướng di chuyển:「朝北走 / 朝海边走去」tương ứng trợ từ chỉ hướng「〜へ」.' },
  { hskTempId: 'slide:chinese-for-hsk5:a0Fh3:2', jlptTempId: 'yg:n5:23:202', kind: 'partial', score: 0.90, note: 'Tranh thủ thời điểm/trạng thái thuận lợi để hành động:「趁热吃 / 趁暑假去旅行」gần khung thời điểm「…とき」.' },
  { hskTempId: 'slide:chinese-for-hsk5:a0Fh3:3', jlptTempId: 'yg:n4:42:310', kind: 'partial', score: 0.91, note: 'Giới từ văn viết dẫn mốc thời gian và địa điểm:「于今晚7点开始 / 位于中国东部」tương ứng trợ từ định vị「〜に」.' },
  { hskTempId: 'slide:chinese-for-hsk5:MIQ1m:1', jlptTempId: 'yg:n5:4:35', kind: 'equivalent', score: 0.94, note: 'Liên từ đẳng lập trang trọng trong văn viết:「A 以及 B」tương ứng trợ từ nối danh từ「N1 と N2」.' },
  { hskTempId: 'slide:chinese-for-hsk5:MIQ1m:2', jlptTempId: 'yg:n4:47:329', kind: 'equivalent', score: 0.96, note: 'Trợ từ ví von & ước đoán:「像孩子似的 / 看起来很紧张似的」tương đương trực tiếp「〜ようです」.' },
  { hskTempId: 'slide:chinese-for-hsk5:MIQ1m:4', jlptTempId: 'yg:n4:48:330', kind: 'equivalent', score: 0.96, note: 'Động từ sai khiến trang trọng gây ra cảm xúc/hành động:「令大家感到兴奋 / 令人深思」tương đương thể sai khiến「〜させる」.' },
  { hskTempId: 'slide:chinese-for-hsk5:MIQ1m:5', jlptTempId: 'yg:n4:48:331', kind: 'partial', score: 0.92, note: 'Tổ chức/cấp trên cử cấp dưới làm việc:「公司派我来北京出差」tương ứng cấu trúc sai khiến chỉ định người thực hiện「N người を/に Vさせる」.' },
  { hskTempId: 'slide:chinese-for-hsk5:MIQ1m:6', jlptTempId: 'yg:n5:12:119', kind: 'contrast', score: 0.92, note: 'So sánh kém hơn ("A không bằng B"): tiếng Trung dùng「A 不如 B (Adj)」, tiếng Nhật dùng「A は B より」đảo chiều hoặc「ほど〜ない」.' },
  { hskTempId: 'slide:chinese-for-hsk5:MIQ1m:7', jlptTempId: 'yg:n4:37:284', kind: 'partial', score: 0.93, note: 'Bị động văn viết trang trọng:「为 + N + 所 + V」(为人所知 / 为她的热情所感动) tương ứng bị động trang trọng「N によって V(受身)」.' },
  { hskTempId: 'slide:chinese-for-hsk5:f8UVP:1', jlptTempId: 'yg:n4:45:322', kind: 'partial', score: 0.91, note: 'Diễn biến trái ngược hẳn với kỳ vọng:「不但没放弃，反而更加努力了」tương ứng sắc thái nghịch lý ngoài dự đoán của「…のに、…」.' },
  { hskTempId: 'slide:chinese-for-hsk5:f8UVP:3', jlptTempId: 'yg:n4:32:250', kind: 'partial', score: 0.92, note: 'So sánh hai phương án để chọn phương án tốt hơn:「与其去饭馆，不如在家吃」tương ứng lựa chọn tối ưu「…ほうがいいです」.' },
  { hskTempId: 'slide:chinese-for-hsk5:f8UVP:4', jlptTempId: 'yg:n4:35:268', kind: 'equivalent', score: 0.95, note: 'Câu điều kiện giả thiết trang trọng ("giả như… thì…"):「假如…，就…」tương đương thể điều kiện「…ば、…」(条件形).' },
  { hskTempId: 'slide:chinese-for-hsk5:f8UVP:5', jlptTempId: 'yg:n4:45:321', kind: 'equivalent', score: 0.95, note: 'Giả thiết tình huống bất lợi hiếm gặp để dự phòng:「万一下雨就麻烦了」tương đương「…場合は」(trường hợp nhỡ đâu…).' },
  { hskTempId: 'slide:chinese-for-hsk5:f8UVP:8', jlptTempId: 'yg:n5:25:216', kind: 'equivalent', score: 0.97, note: 'Câu nhượng bộ giả định ("cho dù… cũng…"):「哪怕下雨，他也坚持跑步」tương đương trực tiếp「…ても、…」.' },
  { hskTempId: 'slide:chinese-for-hsk5:gFId5:1', jlptTempId: 'yg:n5:17:158', kind: 'partial', score: 0.91, note: 'Điều kiện bắt buộc trong văn nghị luận:「必须用尽全力才行」tương ứng nghĩa vụ bắt buộc「Vなければなりません」.' },
  { hskTempId: 'slide:chinese-for-hsk5:toSx9:1', jlptTempId: 'yg:n4:28:224', kind: 'partial', score: 0.91, note: 'Kết hợp song song hai tiêu chí cùng tồn tại:「既让人喜欢又有较多收入」tương ứng mẫu liệt kê song hành「〜し、〜し」.' },
  { hskTempId: 'slide:chinese-for-hsk5:5ftwx:1', jlptTempId: 'yg:n5:25:216', kind: 'partial', score: 0.91, note: 'Cấu trúc vô điều kiện không phụ thuộc hoàn cảnh:「不论距离远近，都把垃圾丢进垃圾桶」tương ứng「…ても、…」.' },
  { hskTempId: 'slide:chinese-for-hsk5:I2qRo:1', jlptTempId: 'yg:n5:11:108', kind: 'partial', score: 0.90, note: 'Phân biệt lượng từ chuyên biệt cho hiện tượng thời tiết (一阵风/雨 vs 一场雨/大风) đối chiếu hệ thống lượng từ tiếng Nhật.' },
  { hskTempId: 'slide:chinese-for-hsk5:piizA:1', jlptTempId: 'yg:n4:27:220', kind: 'partial', score: 0.91, note: 'Bổ ngữ khả năng phủ định về sức chứa:「这部动画片放不下了」đối chiếu phủ định thể khả năng「〜可能形」.' },
  { hskTempId: 'slide:chinese-for-hsk5:Qz7hK:1', jlptTempId: 'yg:n5:22:199', kind: 'partial', score: 0.92, note: 'Trật tự nhiều định ngữ đứng trước danh từ trung tâm (这件漂亮的衣服 / 那个正在吃饭的人) đối chiếu cấu trúc mệnh đề bổ nghĩa danh từ trong tiếng Nhật.' },
  { hskTempId: 'slide:chinese-for-hsk5:NcSS8:2', jlptTempId: 'yg:n5:11:109', kind: 'contrast', score: 0.91, note: 'Khác biệt trật tự số lượng/thời lượng: tiếng Trung đặt bổ ngữ động lượng/thời lượng SAU động từ (批评了一顿 / 下了一阵雨), còn tiếng Nhật đặt lượng từ TRƯỚC động từ.' },
  { hskTempId: 'slide:chinese-for-hsk5:HMZqR:1', jlptTempId: 'yg:n4:43:314', kind: 'partial', score: 0.91, note: 'Bổ ngữ xu hướng chỉ hướng di chuyển về phía/rời xa người nói (走回家来 / 跑上楼去) đối chiếu với「Vてきます / Vていきます」.' },
  { hskTempId: 'slide:chinese-for-hsk5:HMZqR:2', jlptTempId: 'yg:n4:27:220', kind: 'equivalent', score: 0.96, note: 'Bổ ngữ khả năng biểu thị năng lực/điều kiện thực hiện:「听得懂/听不懂, 开得进来/开不进来」tương ứng trực tiếp thể khả năng「〜可能形」.' },
  { hskTempId: 'slide:chinese-for-hsk5:tB9A9:1', jlptTempId: 'yg:n5:16:145', kind: 'partial', score: 0.90, note: 'Câu liên vị nối chuỗi hành động liên tiếp của cùng chủ ngữ (去超市购买节日用品) đối chiếu mạch nối động từ thể て「V1て、V2」.' },
  { hskTempId: 'slide:chinese-for-hsk5:tB9A9:2', jlptTempId: 'yg:n4:37:279', kind: 'equivalent', score: 0.96, note: '4 dạng câu bị động tiếng Hán (会议已经被/给/让/叫公司取消了) tương đương trực tiếp thể bị động tiếng Nhật「〜受身形」.' },
  { hskTempId: 'slide:chinese-for-hsk5:tB9A9:3', jlptTempId: 'yg:n5:10:98', kind: 'partial', score: 0.92, note: 'Câu tồn hiện mở đầu bằng danh từ nơi chốn (海边有几条小船 / 门口悬挂着国旗) tương ứng mẫu câu tồn tại「N địa điểm に N1 が あります/います」.' },
  { hskTempId: 'slide:chinese-for-hsk5:Ghesr:1', jlptTempId: 'yg:n4:44:318', kind: 'equivalent', score: 0.95, note: 'Diễn tả việc gì khó thực hiện trong văn thuyết minh:「新鲜的樱桃难于保存」tương đương trực tiếp「Vにくいです」.' },
  // ── Coursera HSK 5 Part II (考试指导, Modules 9–12) ──
  { hskTempId: 'slide:chinese-for-hsk5:g03QX:1', jlptTempId: 'yg:n5:11:108', kind: 'partial', score: 0.90, note: 'Kết hợp cố định lượng từ + danh từ (一匹马 / 一节车厢 / 一场辩论) đối chiếu hệ thống lượng từ tiếng Nhật.' },
  { hskTempId: 'slide:chinese-for-hsk5:9I23o:1', jlptTempId: 'yg:n4:44:316', kind: 'partial', score: 0.90, note: 'Sắc thái mức độ quá mức gây kết quả bất lợi:「因为太容易而失去吸引力」đối chiếu với「〜すぎます」.' },
  { hskTempId: 'slide:chinese-for-hsk5:n3CJy:1', jlptTempId: 'yg:n4:28:226', kind: 'partial', score: 0.91, note: 'Từ nối nhân quả ngữ cảnh (因而 / 从而 / 导致 / 造成) đối chiếu liên từ kết quả「〜それで」.' },
  { hskTempId: 'slide:chinese-for-hsk5:n3CJy:1', jlptTempId: 'yg:n5:25:216', kind: 'partial', score: 0.90, note: 'Liên từ nhượng bộ「哪怕」(cho dù) trong bài điền từ ngữ cảnh đối chiếu với「…ても、…」.' },
  { hskTempId: 'slide:chinese-for-hsk5:n3CJy:2', jlptTempId: 'yg:n4:32:252', kind: 'partial', score: 0.90, note: 'Biểu đạt cố định phỏng đoán「说不定」(biết đâu, chưa biết chừng) đối chiếu với「〜かもしれません」.' },
  { hskTempId: 'slide:chinese-for-hsk5:uuU4E:1', jlptTempId: 'yg:n5:8:77', kind: 'partial', score: 0.90, note: 'Nhóm liên từ chuyển ngoặt đánh dấu ý chính (但是 / 不过 / 反而) đối chiếu nối vế tương phản「Câu 1 が、câu 2」.' },
  { hskTempId: 'slide:chinese-for-hsk5:uuU4E:1', jlptTempId: 'yg:n5:12:119', kind: 'partial', score: 0.90, note: 'Từ tín hiệu so sánh – lựa chọn trong bài đọc (比 / 不比 / 没有 / 与其…不如…) đối chiếu cấu trúc so sánh tính từ.' },
  { hskTempId: 'slide:chinese-for-hsk5:78PCM:1', jlptTempId: 'yg:n5:8:74', kind: 'partial', score: 0.91, note: 'Trật tự định ngữ đứng trước danh từ trung tâm (良好的教育 / 这次手术) đối chiếu「Aい・Aな + N」.' },
  { hskTempId: 'slide:chinese-for-hsk5:78PCM:2', jlptTempId: 'yg:n4:37:281', kind: 'equivalent', score: 0.96, note: 'Câu bị động「被字句」trong bài sắp xếp câu Q91–98:「这项方案被总裁否定了」tương đương trực tiếp「N1 は N2 に V受身形」.' },
  { hskTempId: 'slide:chinese-for-hsk5:78PCM:2', jlptTempId: 'yg:n4:48:331', kind: 'partial', score: 0.92, note: 'Câu kiêm ngữ khiến động「让」:「他的乐观精神让大家很佩服」đối chiếu thể sai khiến「N người を（に）V sai khiến」.' },
  { hskTempId: 'slide:chinese-for-hsk5:78PCM:2', jlptTempId: 'yg:n5:10:98', kind: 'partial', score: 0.91, note: 'Câu tồn hiện mở đầu bằng cụm nơi chốn:「我们操场上新增了许多运动设施」đối chiếu「N địa điểm に N1 が あります/います」.' },
  { hskTempId: 'slide:chinese-for-hsk5:Sqo2z:1', jlptTempId: 'yg:n5:21:188', kind: 'partial', score: 0.90, note: 'Mẫu trình bày quan điểm trong đoạn văn nghị luận Q100:「我认为……很有必要」đối chiếu「〜と思います」.' },
  // ── Coursera HSK 6 Part I (汉语知识与技能, Modules 1–8) ──
  { hskTempId: 'slide:chinese-for-hsk-6:Ww9Fl:1', jlptTempId: 'yg:n4:36:273', kind: 'equivalent', score: 0.95, note: 'Liên từ mục đích văn viết「以便」(để đạt mục đích) và「以免」(để tránh hậu quả xấu) tương đương trực tiếp「Vる/Vない + ように〜」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:lR76w:1', jlptTempId: 'yg:n4:37:281', kind: 'partial', score: 0.91, note: 'Câu bị động văn viết「被……视为……」(được coi là) đối chiếu thể bị động「N1 は N2 に V受身形」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:nwGp2:1', jlptTempId: 'yg:n5:11:108', kind: 'partial', score: 0.90, note: '12 danh lượng từ chuyên biệt HSK 6 (串/束/卷/栋/幢/粒/丛/枚/枝/副/艘/株) đối chiếu hệ thống lượng từ tiếng Nhật.' },
  { hskTempId: 'slide:chinese-for-hsk-6:6b0vU:1', jlptTempId: 'yg:n4:34:261', kind: 'partial', score: 0.90, note: 'Giới từ văn viết「依据」(căn cứ theo tiêu chuẩn/giám định) đối chiếu mẫu「〜とおりに」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:2RaAo:1', jlptTempId: 'yg:n4:36:273', kind: 'equivalent', score: 0.96, note: 'Cặp liên từ mục đích「以便」(để tiện) vs「以免 / 免得」(để tránh) tương đương trực tiếp「Vる/Vない + ように〜」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:2RaAo:2', jlptTempId: 'yg:n4:28:226', kind: 'partial', score: 0.90, note: 'Liên từ chỉ kết quả/hệ quả「以至 / 以致」đối chiếu liên từ kết quả「〜それで」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:2RaAo:3', jlptTempId: 'yg:n4:28:224', kind: 'partial', score: 0.91, note: 'Liên từ bổ sung thêm lý do「况且」(hơn nữa, vả lại) đối chiếu mẫu liệt kê nhiều lý do「〜し、〜し」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:DnmRt:1', jlptTempId: 'yg:n5:8:77', kind: 'partial', score: 0.90, note: 'Cặp liên từ nhượng bộ–chuyển ngoặt「固然……，但是/可是……」đối chiếu vế tương phản「Câu 1 が、câu 2」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:DnmRt:2', jlptTempId: 'yg:n5:25:212', kind: 'partial', score: 0.91, note: 'Liên từ giả thiết văn viết「倘若……，就……」(nếu như… thì…) đối chiếu điều kiện giả định「Vたら」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:DnmRt:2', jlptTempId: 'yg:n5:11:115', kind: 'equivalent', score: 0.95, note: 'Trợ từ cuối câu giới hạn mức độ「只是/不过……而已」(chỉ là… mà thôi) tương đương trực tiếp「〜だけ」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:bKcUQ:1', jlptTempId: 'yg:n4:35:272', kind: 'equivalent', score: 0.97, note: 'Cấu trúc tăng tiến văn viết「愈……愈……」(山路愈走愈陡) tương đương trực tiếp「〜ば〜ほど」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:bKcUQ:1', jlptTempId: 'yg:n4:44:316', kind: 'equivalent', score: 0.95, note: 'Phó từ chỉ mức độ thái quá「过于」(过于疲劳/过于紧张) tương đương trực tiếp「〜すぎます」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:bKcUQ:2', jlptTempId: 'yg:n5:17:159', kind: 'partial', score: 0.91, note: 'Phó từ phủ định không cần thiết「甭」(= 不用: 你甭说了) đối chiếu「Vなくてもいいです」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:iKM4O:1', jlptTempId: 'yg:n4:39:296', kind: 'partial', score: 0.90, note: 'Cấu trúc giải thích nguyên nhân văn viết「之所以能够……，除了……外……」đối chiếu nguyên nhân khách quan「〜ので」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:6ecVI:1', jlptTempId: 'yg:n5:25:216', kind: 'equivalent', score: 0.96, note: 'Câu nhượng bộ giả định「哪怕它不小心触到了你的身体，也不会做任何侵犯」tương đương trực tiếp「…ても、…」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:ja9PD:1', jlptTempId: 'yg:n5:11:115', kind: 'partial', score: 0.90, note: 'Phó từ tách riêng duy nhất một ngoại lệ「唯独」(唯独他沉默不语) đối chiếu sắc thái giới hạn「〜だけ」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:ja9PD:2', jlptTempId: 'yg:n5:19:177', kind: 'partial', score: 0.91, note: 'Phó từ lặp luân phiên hai trạng thái「时而下雨，时而晴天」đối chiếu mẫu luân phiên「V1たり、V2たりします」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:v7HWw:2', jlptTempId: 'yg:n4:45:322', kind: 'partial', score: 0.90, note: 'Cấu trúc trái ngược kỳ vọng「尽管天气很冷，可他照样去操场跑步」đối chiếu「〜のに」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:30Nev:2', jlptTempId: 'yg:n5:17:158', kind: 'partial', score: 0.91, note: 'Phó từ yêu cầu bắt buộc trang trọng「务必」(请诸位务必出席) đối chiếu nghĩa vụ bắt buộc「Vなければなりません」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:30Nev:2', jlptTempId: 'yg:n4:45:322', kind: 'equivalent', score: 0.96, note: 'Phó từ tương phản rõ rành rành「明明知道自己错了，可就是不愿意承认」tương đương trực tiếp sắc thái trách móc/bất ngờ của「〜のに」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:6NC18:1', jlptTempId: 'yg:n4:44:316', kind: 'partial', score: 0.90, note: 'Phó từ chê mức độ quá đà「未免太过分了」đối chiếu sắc thái quá mức bất lợi của「〜すぎます」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:6NC18:2', jlptTempId: 'yg:n4:45:322', kind: 'partial', score: 0.90, note: 'Phó từ trái kỳ vọng oái oăm「我们刚要出门，偏偏下起大雨来」đối chiếu sắc thái trớ trêu của「〜のに」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:mWc1V:1', jlptTempId: 'yg:n4:30:238', kind: 'equivalent', score: 0.95, note: 'Phó từ làm sẵn từ trước「预先订好住宿的酒店 / 预先通知」tương đương trực tiếp「Vておきます」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:2jwW7:1', jlptTempId: 'yg:n4:39:296', kind: 'partial', score: 0.90, note: 'Cấu trúc nêu nguyên nhân văn thuyết minh「之所以也被称为“纸”，是因为……」đối chiếu mệnh đề nguyên nhân「〜ので」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:nxWtb:1', jlptTempId: 'yg:n5:8:77', kind: 'partial', score: 0.90, note: 'Cặp liên từ tương phản khóa câu điền chỗ trống「虽然太阳风的密度十分稀薄，但它的速度很快」đối chiếu「Câu 1 が、câu 2」.' },
  // ── Coursera HSK 6 Part II (考试指导, Modules 9–12) ──
  { hskTempId: 'slide:chinese-for-hsk-6:jmUQi:1', jlptTempId: 'yg:n4:42:309', kind: 'partial', score: 0.90, note: 'Phân biệt mục đích「以便」(để tiện) vs hệ quả xấu「以致」và nguyên nhân「由于」vs động cơ「出于」trong bài tìm câu sai 病句, đối chiếu「ように vs ために」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:sEU3q:1', jlptTempId: 'yg:n4:48:330', kind: 'partial', score: 0.92, note: 'Lỗi thiếu động từ sai khiến trong「使令句」(并且使脑力、体力得到恢复) đối chiếu động từ thể sai khiến「〜させる」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:sEU3q:1', jlptTempId: 'yg:n4:38:291', kind: 'partial', score: 0.91, note: 'Câu chẻ nhấn thời gian quá khứ「是在1974年发现的」(không dùng「了」) đối chiếu câu chẻ nhấn mạnh「〜のは N です」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:sEU3q:2', jlptTempId: 'yg:n5:22:199', kind: 'equivalent', score: 0.96, note: 'Trật tự định ngữ đặt TRƯỚC danh từ trung tâm「我为什么想提拔他的理由」(× 我的理由为什么…) tương đương trực tiếp cấu trúc「Mệnh đề bổ nghĩa + N」trong tiếng Nhật.' },
  { hskTempId: 'slide:chinese-for-hsk-6:B2Ttc:1', jlptTempId: 'yg:n5:12:120', kind: 'partial', score: 0.91, note: 'Cặp hư từ lựa chọn cố định「与其说……不如说……」trong Đọc Phần 2 đối chiếu cấu trúc so sánh lựa chọn「AよりBのほうがいい」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:QJ0qO:1', jlptTempId: 'yg:n4:35:269', kind: 'partial', score: 0.90, note: 'Nhóm liên từ điều kiện khóa đáp án 选句填空「如果……那么 / 只要……就 / 只有……才」đối chiếu hệ thống điều kiện「と・たら・ば」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:QJ0qO:1', jlptTempId: 'yg:n4:35:272', kind: 'equivalent', score: 0.95, note: 'Cặp liên từ tăng tiến「越……越……」trong bảng关联词 Đọc Phần 3 tương đương trực tiếp「〜ば〜ほど」.' },
  { hskTempId: 'slide:chinese-for-hsk-6:Czu6r:1', jlptTempId: 'yg:n4:33:260', kind: 'partial', score: 0.90, note: 'Kỹ thuật chuyển hội thoại trực tiếp sang lời kể gián tiếp「对话改叙述」khi tóm tắt Câu 101 đối chiếu tường thuật gián tiếp「〜と言っていました」.' },
];

const STAGE_SUBTITLES: Record<HskLevel, string> = {
  'HSK 1': 'Chinese for HSK 1 (Coursera) · Nền tảng giao tiếp & đối chiếu JLPT N5',
  'HSK 2': 'Chinese for HSK 2 (Coursera) · Mở rộng hội thoại & đối chiếu JLPT N5–N4',
  'HSK 3': 'Chinese for HSK 3 Part I & II (Coursera) · Ngữ pháp trung cấp sơ kỳ & JLPT N5–N4',
  'HSK 4': 'Chinese for HSK 4 (Coursera) · Trung cấp & phần giao thoa JLPT N5–N4',
  'HSK 5': 'Chinese for HSK 5 (Coursera) · Cao cấp sơ kỳ (giữ phần ngoài N5–N4 trên trục HSK)',
  'HSK 6': 'Chinese for HSK 6 (Coursera) · Cao cấp (giữ phần ngoài N5–N4 trên trục HSK)',
};

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const [
    rawCoursera,
    rawYouTube,
    rawHanzii,
    rawKanjiMini,
    rawHanzi,
    s2tw,
    tw2s,
    existingKanji,
  ] = await Promise.all([
    readFile(join(RAW_DIR, 'coursera/hsk-extracted.json'), 'utf8').then((s) => JSON.parse(s) as RawCourseraData),
    readFile(join(RAW_DIR, 'youtube/jlpt-extracted.json'), 'utf8').then((s) => JSON.parse(s) as RawYouTubeData),
    readJsonIfExists<RawHanziiWord[]>(join(RAW_DIR, 'hanzii-hsk.json')),
    readFile(join(RAW_DIR, 'kanjimini.json'), 'utf8').then((s) => JSON.parse(s) as Array<{ w: string; h: string }>),
    readFile(join(RAW_DIR, 'hanzi.json'), 'utf8').then(
      (s) => JSON.parse(s) as Record<string, string | Record<string, string>>,
    ),
    readFile(join(RAW_DIR, 'opencc-s2tw.json'), 'utf8').then((s) => JSON.parse(s) as OpenCCJson),
    readFile(join(RAW_DIR, 'opencc-tw2s.json'), 'utf8').then((s) => JSON.parse(s) as OpenCCJson),
    readJsonIfExists<KanjiEntry[]>(join(OUT_DIR, 'kanji.json')),
  ]);

  const { toTrad, toSimpChar, toCanonical } = buildConverters(s2tw, tw2s);

  const kanjiMap = new Map<string, string>();
  for (const k of rawKanjiMini) {
    if (k.w && k.h) kanjiMap.set(k.w, k.h.split(',')[0].trim().toLowerCase());
  }
  const kanjiByChar = new Map<string, KanjiEntry>((existingKanji ?? []).map((k) => [k.k, k]));
  const tradToShinjitai = new Map<string, string>();
  for (const [jp, trad] of Object.entries(SHINJITAI_TO_TRAD)) {
    if (!tradToShinjitai.has(trad)) tradToShinjitai.set(trad, jp);
  }

  // Auxiliary m_ja lookup strictly for words already extracted from Coursera
  const hanziiJaMap = new Map<string, string>();
  for (const x of rawHanzii ?? []) {
    const w = x.w?.trim();
    if (w && x.m_ja?.trim() && !hanziiJaMap.has(w)) {
      hanziiJaMap.set(w, x.m_ja.trim());
    }
  }

  const rawSlideKnowledge: RawSlideKnowledge[] = [];
  const slideRoot = join(RAW_DIR, 'coursera/slide-knowledge');
  try {
    const courseDirs = await readdir(slideRoot);
    for (const dirName of courseDirs.sort()) {
      const subPath = join(slideRoot, dirName);
      const st = await stat(subPath);
      if (!st.isDirectory()) continue;
      const files = (await readdir(subPath)).filter((f) => f.endsWith('.json')).sort();
      for (const fn of files) {
        const parsed = JSON.parse(await readFile(join(subPath, fn), 'utf8')) as RawSlideKnowledge;
        if (parsed.extractedFromSlides && parsed.itemId) rawSlideKnowledge.push(parsed);
      }
    }
  } catch {
    // slide-knowledge directory is optional when no slides have been extracted yet
  }

  const slideKnowledgeByKey = new Map<string, RawSlideKnowledge>(
    rawSlideKnowledge.map((sk) => [`${sk.courseSlug}|${sk.itemId}`, sk]),
  );
  // Map slide-knowledge itemIds to their canonical Coursera source so lesson buckets stay 1-to-1 and sorted
  const slideSourceByKey = new Map<string, CourseraSourceRef>();
  for (const item of [...rawCoursera.grammar, ...rawCoursera.vocab]) {
    const key = `${item.source.courseSlug}|${item.source.itemId}`;
    const sk = slideKnowledgeByKey.get(key);
    if (sk && !slideSourceByKey.has(key)) {
      slideSourceByKey.set(key, {
        ...item.source,
        itemUrl: sk.itemUrl || item.source.itemUrl,
        extractionMethod: 'video_slides',
      });
    }
  }
  const missingCourseSlugs = new Set<string>();
  for (const [key, sk] of slideKnowledgeByKey) {
    if (!slideSourceByKey.has(key)) missingCourseSlugs.add(sk.courseSlug);
  }
  for (const slug of missingCourseSlugs) {
    const rawCourse = await readJsonIfExists<{
      courseName?: string;
      hskLevel?: HskLevel;
      modules?: Array<{
        moduleIndex: number;
        moduleTitle: string;
        items?: Array<{ lessonIndex: number; lessonTitle: string; itemId: string; itemUrl: string }>;
      }>;
    }>(join(RAW_DIR, `coursera/${slug}.json`));
    if (!rawCourse?.modules) continue;
    for (const m of rawCourse.modules) {
      for (const it of m.items ?? []) {
        const key = `${slug}|${it.itemId}`;
        const sk = slideKnowledgeByKey.get(key);
        if (sk && !slideSourceByKey.has(key)) {
          slideSourceByKey.set(key, {
            courseSlug: sk.courseSlug,
            courseName: rawCourse.courseName || `Chinese for ${sk.hskLevel}`,
            hskLevel: sk.hskLevel,
            moduleIndex: m.moduleIndex,
            moduleTitle: m.moduleTitle.replace(/\s+/g, ' ').trim(),
            lessonIndex: it.lessonIndex,
            lessonTitle: it.lessonTitle.replace(/\s+/g, ' ').trim(),
            itemId: sk.itemId,
            itemUrl: sk.itemUrl || it.itemUrl,
            extractionMethod: 'video_slides',
          });
        }
      }
    }
  }
  for (const [key, sk] of slideKnowledgeByKey) {
    if (!slideSourceByKey.has(key)) {
      const lessonNumMatch = sk.lessonTitle.match(/Lesson\s+(\d+)/i);
      slideSourceByKey.set(key, {
        courseSlug: sk.courseSlug,
        courseName: `Chinese for ${sk.hskLevel}`,
        hskLevel: sk.hskLevel,
        moduleIndex: sk.moduleIndex,
        moduleTitle: sk.moduleTitle,
        lessonIndex: lessonNumMatch ? Number(lessonNumMatch[1]) : 1,
        lessonTitle: sk.lessonTitle,
        itemId: sk.itemId,
        itemUrl: sk.itemUrl,
        extractionMethod: 'video_slides',
      });
    }
  }

  // 1. Build deduplicated HskWord[] from Coursera HSK 1-6 ONLY (enriched with video-slide vocab)
  const hskByWord = new Map<string, HskWord>();
  for (const item of rawCoursera.vocab) {
    const w = item.w?.trim();
    if (!w) continue;
    const level = item.source.hskLevel;
    const cleanedM = cleanCourseraViGloss(item.m ?? '', w);
    const existing = hskByWord.get(w);
    if (existing) {
      if (HSK_ORDER[level] < HSK_ORDER[existing.level]) {
        existing.level = level;
        existing.sources.unshift(item.source);
      } else {
        const dupSource = existing.sources.some(
          (s) => s.courseSlug === item.source.courseSlug && s.itemId === item.source.itemId,
        );
        if (!dupSource) existing.sources.push(item.source);
      }
      if (cleanedM && !existing.m.toLowerCase().includes(cleanedM.toLowerCase())) {
        existing.m = `${existing.m}; ${cleanedM}`;
      }
      if (!existing.example && item.example?.trim()) existing.example = item.example.trim();
      continue;
    }

    const tradRaw = item.trad?.trim() || toTrad(cleanWordKey(w));
    const cleanP = sanitizePinyin(item.p ?? '');
    const hv = computeHskHanViet(w, cleanP, rawHanzi, tradRaw);
    const cleanEx = sanitizeHskExample(w, item.example);
    const mJa = hanziiJaMap.get(w);
    hskByWord.set(w, {
      id: `zh:${w}`,
      w,
      ...(tradRaw && tradRaw !== w ? { trad: tradRaw } : {}),
      p: cleanP,
      hv,
      m: cleanedM,
      ...(item.mEn?.trim() ? { mEn: item.mEn.trim() } : {}),
      ...(mJa ? { mJa } : {}),
      level,
      ...(cleanEx ? { example: cleanEx } : {}),
      mappingStatus: 'unmapped',
      sources: [item.source],
    });
  }

  // Enrich/add Coursera video-slide vocab items so slide-only words appear in lessons & JLPT mapping
  // Also preserve exact per-lesson taught senses for polysemous/polyphonic words shown in LessonView/HskCourseView
  const slideVocabAttachments: Array<{ source: CourseraSourceRef; hskId: string }> = [];
  const lessonSenseByKey = new Map<string, { p?: string; m?: string; mEn?: string }>();
  for (const [key, sk] of slideKnowledgeByKey) {
    const slideSource = slideSourceByKey.get(key)!;
    for (const sv of sk.vocabFromSlides ?? []) {
      const w = sv.w?.trim();
      if (!w) continue;
      const cleanedVi = cleanCourseraViGloss(sv.mVi ?? sv.mEn ?? '', w);
      const cleanSlideP = sanitizePinyin(sv.p ?? '');
      const cleanSlideEn = sv.mEn?.trim() || undefined;
      const hskId = `zh:${w}`;
      const existing = hskByWord.get(w);
      if (existing) {
        if (!existing.mEn && cleanSlideEn) existing.mEn = cleanSlideEn;
        if (!existing.m && cleanedVi) existing.m = cleanedVi;
        const hasSlideSrc = existing.sources.some(
          (s) => s.courseSlug === slideSource.courseSlug && s.itemId === slideSource.itemId,
        );
        if (!hasSlideSrc) existing.sources.push(slideSource);
      } else {
        const tradRaw = toTrad(cleanWordKey(w));
        const hv = computeHskHanViet(w, cleanSlideP, rawHanzi, tradRaw);
        const mJa = hanziiJaMap.get(w);
        hskByWord.set(w, {
          id: hskId,
          w,
          ...(tradRaw && tradRaw !== w ? { trad: tradRaw } : {}),
          p: cleanSlideP,
          hv,
          m: cleanedVi,
          ...(cleanSlideEn ? { mEn: cleanSlideEn } : {}),
          ...(mJa ? { mJa } : {}),
          level: sk.hskLevel,
          mappingStatus: 'unmapped',
          sources: [slideSource],
        });
      }
      if (cleanedVi || cleanSlideP || cleanSlideEn) {
        lessonSenseByKey.set(`${slideSource.courseSlug}|${slideSource.itemId}|${hskId}`, {
          ...(cleanSlideP ? { p: cleanSlideP } : {}),
          ...(cleanedVi ? { m: cleanedVi } : {}),
          ...(cleanSlideEn ? { mEn: cleanSlideEn } : {}),
        });
      }
      slideVocabAttachments.push({ source: slideSource, hskId });
    }
  }

  // Apply curated audit overrides & re-sanitize examples/Hán-Việt across all HSK words
  // Merge HSK_MULTI_OCC_WORD_FIXES over HSK_WORD_FIXES so refined fields win while keeping untouched fields
  for (const [w, hw] of hskByWord) {
    hw.p = sanitizePinyin(hw.p);
    const baseFix = HSK_WORD_FIXES[w];
    const occFix = HSK_MULTI_OCC_WORD_FIXES[w];
    const fix = baseFix || occFix ? { ...(baseFix ?? {}), ...(occFix ?? {}) } : undefined;
    if (fix) {
      if (fix.p !== undefined) hw.p = sanitizePinyin(fix.p);
      if (fix.trad !== undefined) {
        if (fix.trad === '' || fix.trad === w) delete hw.trad;
        else hw.trad = fix.trad;
      }
      if (fix.m !== undefined) hw.m = fix.m;
      if (fix.mEn !== undefined) hw.mEn = fix.mEn;
      if (fix.example !== undefined) hw.example = fix.example;
      if (fix.hv !== undefined) hw.hv = fix.hv;
      else hw.hv = computeHskHanViet(w, hw.p, rawHanzi, hw.trad);
    } else {
      hw.hv = computeHskHanViet(w, hw.p, rawHanzi, hw.trad);
      const sanitizedEx = sanitizeHskExample(w, hw.example);
      if (sanitizedEx) hw.example = sanitizedEx;
      else delete hw.example;
    }
  }

  // Restore confirmed raw Coursera vocabulary drops (preserving existing IDs and chunk boundaries)
  for (const r of COURSERA_RESTORED_OCCURRENCES) {
    const src: CourseraSourceRef = {
      courseSlug: r.courseSlug,
      courseName: r.courseName,
      hskLevel: r.hskLevel,
      moduleIndex: r.moduleIndex,
      moduleTitle: r.moduleTitle,
      lessonIndex: r.lessonIndex,
      lessonTitle: r.lessonTitle,
      itemId: r.itemId,
      itemUrl: r.itemUrl,
      extractionMethod: 'reading',
    };
    const existing = hskByWord.get(r.w);
    if (existing) {
      if (!existing.sources.some((s) => s.courseSlug === src.courseSlug && s.itemId === src.itemId)) {
        existing.sources.push(src);
      }
    } else {
      const tradRaw = toTrad(cleanWordKey(r.w));
      const cleanP = sanitizePinyin(r.p);
      const occFix = HSK_MULTI_OCC_WORD_FIXES[r.w];
      const mJa = hanziiJaMap.get(r.w);
      hskByWord.set(r.w, {
        id: `zh:${r.w}`,
        w: r.w,
        ...(tradRaw && tradRaw !== r.w ? { trad: tradRaw } : {}),
        p: occFix?.p ? sanitizePinyin(occFix.p) : cleanP,
        hv: occFix?.hv ?? computeHskHanViet(r.w, cleanP, rawHanzi, tradRaw),
        m: occFix?.m ?? r.m,
        mEn: occFix?.mEn ?? r.mEn,
        ...(mJa ? { mJa } : {}),
        level: r.hskLevel,
        mappingStatus: 'unmapped',
        sources: [src],
      });
    }
  }

  // Overlay frame-extracted N5 & N4 Minna lessons (paired vocab -> grammar) onto rawYouTube
  const ytLessons: RawYouTubeSlideLesson[] = [];
  for (const lvlDir of ['n5', 'n4'] as const) {
    const ytSlideRoot = join(RAW_DIR, `youtube/slide-knowledge/${lvlDir}`);
    try {
      const ytFiles = (await readdir(ytSlideRoot)).filter((f) => f.endsWith('.json')).sort();
      for (const fn of ytFiles) {
        const parsed = JSON.parse(await readFile(join(ytSlideRoot, fn), 'utf8')) as RawYouTubeSlideLesson;
        if (parsed.extractedFromVideoFrames && parsed.minnaLesson) ytLessons.push(parsed);
      }
    } catch {
      // Optional directory when no frames for this level have been extracted yet
    }
  }
  const cleanSlideHeadword = (s: string) =>
    s.replace(/[［\[「]な[］\]」]$/u, '').replace(/^[［\[「]お[］\]」]/u, '').trim();
  const coveredVocabKeys = new Set(
    ytLessons.filter((l) => l.vocab.length > 0).map((l) => `${l.jlptLevel}:${l.minnaLesson}`),
  );
  const coveredGrammarKeys = new Set(
    ytLessons.filter((l) => l.grammar.length > 0).map((l) => `${l.jlptLevel}:${l.minnaLesson}`),
  );
  rawYouTube.vocab = rawYouTube.vocab.filter(
    (item) => !(item.source.minnaLesson && coveredVocabKeys.has(`${item.source.jlptLevel}:${item.source.minnaLesson}`)),
  );
  // Replace all legacy ASR caption N5/N4 grammar entries with canonical video-frame slides
  rawYouTube.grammar = rawYouTube.grammar.filter(
    (g) => !(g.source.minnaLesson && coveredGrammarKeys.has(`${g.source.jlptLevel}:${g.source.minnaLesson}`)),
  );
  for (const lesson of ytLessons.sort((a, b) => a.minnaLesson - b.minnaLesson)) {
    const lvl = lesson.jlptLevel;
    const lvlTag = lvl.toLowerCase();
    if (lesson.vocab.length > 0) {
      const vSrc: YouTubeSourceRef = {
        playlistId: lesson.sources.vocab.playlistId as YouTubeSourceRef['playlistId'],
        playlistTitle: lesson.sources.vocab.playlistTitle,
        jlptLevel: lvl,
        kind: 'vocab',
        videoIndex: lesson.sources.vocab.videoIndex,
        videoId: lesson.sources.vocab.videoId,
        videoTitle: lesson.sources.vocab.videoTitle,
        videoUrl: lesson.sources.vocab.videoUrl,
        minnaLesson: lesson.minnaLesson,
        extractionMethod: 'video_frames',
      };
      lesson.vocab.forEach((v, idx) => {
        rawYouTube.vocab.push({
          tempId: `yv:${lvlTag}:${lesson.minnaLesson}:${v.n ?? idx + 1}:${idx + 1}`,
          w: cleanSlideHeadword(v.w),
          r: cleanSlideHeadword(v.r),
          m: v.m,
          source: vSrc,
        });
      });
    }
    if (lesson.grammar.length > 0) {
      const gSrc: YouTubeSourceRef = {
        playlistId: lesson.sources.grammar.playlistId as YouTubeSourceRef['playlistId'],
        playlistTitle: lesson.sources.grammar.playlistTitle,
        jlptLevel: lvl,
        kind: 'grammar',
        videoIndex: lesson.sources.grammar.videoIndex,
        videoId: lesson.sources.grammar.videoId,
        videoTitle: lesson.sources.grammar.videoTitle,
        videoUrl: lesson.sources.grammar.videoUrl,
        minnaLesson: lesson.minnaLesson,
        extractionMethod: 'video_frames',
      };
      lesson.grammar.forEach((sg, idx) => {
        rawYouTube.grammar.push({
          tempId: `yg:${lvlTag}:${lesson.minnaLesson}:${sg.n ?? idx + 1}`,
          t: sg.t,
          syn: sg.syn,
          ex: sg.ex,
          ...(sg.note ? { note: sg.note } : {}),
          source: gSrc,
        });
      });
    }
  }

  // 2. Build deduplicated JlptWord[] from YouTube N5-N4 ONLY
  const jlptByWord = new Map<string, JlptWord>();
  for (const item of rawYouTube.vocab) {
    const w = item.w?.trim();
    if (!w) continue;
    const level = item.source.jlptLevel;
    assert.ok(level === 'N5' || level === 'N4', `Unexpected JLPT vocab level: ${level} on ${w}`);
    const fixedM = JLPT_GLOSS_FIX[w] ?? (item.m ?? '').replace(/\s+/g, ' ').trim();
    const existing = jlptByWord.get(w);
    if (existing) {
      if (JLPT_ORDER[level] < JLPT_ORDER[existing.level]) {
        existing.level = level;
        existing.sources.unshift(item.source);
      } else {
        const dupSource = existing.sources.some(
          (s) => s.videoId === item.source.videoId && s.videoIndex === item.source.videoIndex,
        );
        if (!dupSource) existing.sources.push(item.source);
      }
      // Merge distinct readings and meanings from later Minna lessons without changing ja:<w> ID
      const nextR = (item.r ?? '').trim();
      if (nextR) {
        const existingReadings = existing.r.split(/\s*\/\s*/).map((s) => s.trim()).filter(Boolean);
        if (!existingReadings.includes(nextR)) {
          existing.r = existingReadings.length > 0 ? `${existing.r} / ${nextR}` : nextR;
        }
      }
      if (fixedM && !JLPT_GLOSS_FIX[w]) {
        const normExisting = existing.m.toLowerCase();
        const nextParts = fixedM.split(/[;；]/).map((s) => s.trim()).filter(Boolean);
        for (const part of nextParts) {
          if (part && !normExisting.includes(part.toLowerCase())) {
            existing.m = existing.m ? `${existing.m}; ${part}` : part;
          }
        }
      }
      continue;
    }
    jlptByWord.set(w, {
      id: `ja:${w}`,
      w,
      r: (item.r ?? '').trim(),
      hv: item.hv?.trim() || computeJlptHanViet(w, kanjiMap, rawHanzi, toSimpChar),
      m: fixedM,
      level,
      sources: [item.source],
    });
  }

  // Ingest Udemy Online Japanese N3 Course vocabulary (additive: preserve existing N5/N4 IDs & levels)
  const udemyN3Course = JSON.parse(await readFile(join(OUT_DIR, 'n3-vocab-course.json'), 'utf8')) as {
    source: { courseTitle: string; courseUrl: string };
    lessons: Array<{
      lesson: number;
      titleJa: string;
      titleEn: string;
      vocab: Array<{ n: number; w: string; r: string; pos: string; m: string; mEn: string; hskId?: string }>;
    }>;
  };

  if (udemyN3Course) {
    for (const lesson of udemyN3Course.lessons) {
      const srcRef: YouTubeSourceRef = {
        playlistId: 'udemy-n3-vocab',
        playlistTitle: udemyN3Course.source.courseTitle,
        jlptLevel: 'N3',
        kind: 'vocab',
        videoIndex: lesson.lesson,
        videoId: `udemy-n3-l${lesson.lesson}`,
        videoTitle: `Online Japanese N3 · Bài ${lesson.lesson}`,
        videoUrl: udemyN3Course.source.courseUrl,
        channel: 'Attain Corporation (Udemy)',
        extractionMethod: 'pdf_textbook',
      };
      for (const v of lesson.vocab) {
        const w = v.w.trim();
        if (!w) continue;
        const mEn = v.mEn?.trim() || '';
        const existing = jlptByWord.get(w);
        if (existing) {
          if (mEn && !existing.mEn) existing.mEn = mEn;
          continue;
        }
        jlptByWord.set(w, {
          id: `ja:${w}`,
          w,
          r: v.r.trim(),
          hv: computeJlptHanViet(w, kanjiMap, rawHanzi, toSimpChar),
          m: v.m.trim(),
          ...(mEn ? { mEn } : {}),
          level: 'N3',
          sources: [srcRef],
        });
      }
    }
  }

  // Ingest Udemy Online Japanese N2 Course vocabulary (additive: preserve existing N5/N4/N3 IDs & levels)
  const udemyN2Course = await readJsonIfExists<{
    source: { courseTitle: string; courseUrl: string };
    lessons: Array<{
      lesson: number;
      titleJa: string;
      titleEn: string;
      vocab: Array<{ n: number; w: string; r: string; pos: string; m: string; mEn: string; hskId?: string }>;
    }>;
  }>(join(OUT_DIR, 'n2-vocab-course.json'));

  if (udemyN2Course) {
    for (const lesson of udemyN2Course.lessons) {
      const srcRef: YouTubeSourceRef = {
        playlistId: 'udemy-n2-vocab',
        playlistTitle: udemyN2Course.source.courseTitle,
        jlptLevel: 'N2',
        kind: 'vocab',
        videoIndex: lesson.lesson,
        videoId: `udemy-n2-l${lesson.lesson}`,
        videoTitle: `Online Japanese N2 · Bài ${lesson.lesson}`,
        videoUrl: udemyN2Course.source.courseUrl,
        channel: 'Attain Corporation (Udemy)',
        extractionMethod: 'pdf_textbook',
      };
      for (const v of lesson.vocab) {
        const w = v.w.trim();
        if (!w) continue;
        const mEn = v.mEn?.trim() || '';
        const existing = jlptByWord.get(w);
        if (existing) {
          if (mEn && !existing.mEn) existing.mEn = mEn;
          continue;
        }
        jlptByWord.set(w, {
          id: `ja:${w}`,
          w,
          r: v.r.trim(),
          hv: computeJlptHanViet(w, kanjiMap, rawHanzi, toSimpChar),
          m: v.m.trim(),
          ...(mEn ? { mEn } : {}),
          level: 'N2',
          sources: [srcRef],
        });
      }
    }
  }

  // Backfill English glosses for remaining N5-N4 JLPT entries from compact JMdict map (EDRDG, CC BY-SA 4.0)
  const jmdictJlptEn = await readJsonIfExists<{ entries?: Record<string, string> }>(
    join(RAW_DIR, 'jmdict-jlpt-en.json'),
  );
  if (jmdictJlptEn?.entries) {
    for (const [w, j] of jlptByWord) {
      if (!j.mEn) {
        const gloss = jmdictJlptEn.entries[w]?.trim();
        if (gloss) j.mEn = gloss;
      }
    }
  }

  const hskList = [...hskByWord.values()];
  const jlptList = [...jlptByWord.values()];

  // 3. Build JLPT vocab indices for precision mapping
  const jlptByCanon = new Map<string, JlptWord[]>();
  const jlptByExact = new Map<string, JlptWord>();
  const jlptByKanaReading = new Map<string, JlptWord[]>();
  const jlptByViGloss = new Map<string, JlptWord[]>();

  for (const j of jlptList) {
    jlptByExact.set(j.w, j);
    if (CJK_RE.test(j.w)) {
      const canon = toCanonical(j.w, true);
      if (canon) {
        const arr = jlptByCanon.get(canon) ?? [];
        arr.push(j);
        jlptByCanon.set(canon, arr);
      }
      if (j.w.endsWith('する') && j.w.length >= 4) {
        const stemCanon = toCanonical(j.w.slice(0, -2), true);
        const arr = jlptByCanon.get(stemCanon) ?? [];
        arr.push(j);
        jlptByCanon.set(stemCanon, arr);
      }
    } else {
      const arr = jlptByKanaReading.get(j.w) ?? [];
      arr.push(j);
      jlptByKanaReading.set(j.w, arr);
    }

    const glosses = extractViGlosses(j.m).slice(0, 2);
    for (let gi = 0; gi < glosses.length; gi++) {
      const g = glosses[gi];
      if (g.length < 4 || VI_STOPWORDS.has(g)) continue;
      if (!g.includes(' ') && (gi > 0 || AMBIGUOUS_SINGLE_VI.has(g))) continue;
      const arr = jlptByViGloss.get(g) ?? [];
      arr.push(j);
      jlptByViGloss.set(g, arr);
    }
  }

  // 4. Precision-over-recall Vocab Mapping (Coursera HSK 1-6 <-> YouTube N5-N4)
  const mappingMap = new Map<string, VocabMapping>();
  const mappingsByHsk = new Map<string, VocabMapping[]>();
  const mappedHsk = new Set<string>();
  const mappedJlpt = new Set<string>();

  const addVocabMapping = (m: VocabMapping) => {
    const prev = mappingMap.get(m.id);
    if (!prev || m.score > prev.score) {
      mappingMap.set(m.id, m);
      mappedHsk.add(m.hskId);
      mappedJlpt.add(m.jlptId);
    }
  };

  for (const h of hskList) {
    const jaTokens = parseJaGlosses(h.mJa);
    const hCanon = toCanonical(h.w, false);

    // Tier 1: Canonical Hanzi match (cognate vs false_friend)
    let hasTier1 = false;
    for (const j of jlptByCanon.get(hCanon) ?? []) {
      if (VOCAB_MAPPING_DENYLIST.has(`${h.w}|${j.w}`)) continue;
      hasTier1 = true;
      const pairKey = `${h.w}|${j.w}`;
      const forcedFalseFriend =
        FALSE_FRIEND_FORCE.has(pairKey) || Boolean(N3_FALSE_FRIEND_NOTES[pairKey]);
      const viConfirms =
        !forcedFalseFriend &&
        (hasViSemanticOverlap(h.m, j.m) ||
          COGNATE_VI_SYNONYMS.has(pairKey) ||
          N3_COGNATE_VI_SYNONYMS.has(pairKey));
      const exactChars = cleanWordKey(h.w) === j.w;
      const kind: MappingKind = viConfirms ? 'cognate' : 'false_friend';
      const note =
        kind === 'false_friend'
          ? N3_FALSE_FRIEND_NOTES[pairKey] ??
            `TQ (${h.p}): ${shortGloss(h.m)} ≠ Nhật (${j.r}): ${shortGloss(j.m)}`
          : N3_COGNATE_NUANCE_NOTES[pairKey];
      addVocabMapping({
        id: `m:${h.id}|${j.id}`,
        hskId: h.id,
        jlptId: j.id,
        kind,
        reason: exactChars ? 'hanzi_exact' : 'hanzi_norm',
        score: kind === 'cognate' ? 0.96 : 0.90,
        ...(note ? { note } : {}),
      });
    }

    // Tier 2: m_ja match confirmed by Vietnamese semantic overlap or curated synonym (N5-N4 only; N3 uses strict Tier-1 Hanzi/Shinjitai)
    let tier2Hits = 0;
    for (const tok of jaTokens) {
      const ej = jlptByExact.get(tok) ?? jlptByKanaReading.get(tok)?.[0];
      if (!ej || ej.level === 'N3' || mappingMap.has(`m:${h.id}|${ej.id}`)) continue;
      if (VOCAB_MAPPING_DENYLIST.has(`${h.w}|${ej.w}`)) continue;
      const viOk = hasViSemanticOverlap(h.m, ej.m);
      const curOk = SEMANTIC_MJA_SYNONYMS.has(`${h.w}|${ej.w}`);
      if (!viOk && !curOk) continue;
      // Guard polysemous single-char HSK words (e.g. 所) against secondary-sense collisions
      if (h.w.length === 1 && !curOk) {
        const hGlosses = extractViGlosses(h.m);
        if (hGlosses.length >= 3 && !hasViSemanticOverlap(hGlosses[0], ej.m)) continue;
      }
      addVocabMapping({
        id: `m:${h.id}|${ej.id}`,
        hskId: h.id,
        jlptId: ej.id,
        kind: 'semantic',
        reason: 'm_ja',
        score: viOk ? 0.93 : 0.88,
      });
      if (++tier2Hits >= 2) break;
    }

    // Tier 3: High-precision Vietnamese gloss overlap (only when Tier 1 & Tier 2 absent)
    if (!hasTier1 && tier2Hits === 0) {
      const hGlosses = extractViGlosses(h.m).slice(0, 2);
      const candidates: JlptWord[] = [];
      for (let gi = 0; gi < hGlosses.length; gi++) {
        const g = hGlosses[gi];
        if (!g.includes(' ') && (gi > 0 || AMBIGUOUS_SINGLE_VI.has(g))) continue;
        const hits = jlptByViGloss.get(g);
        if (hits && hits.length <= 2) candidates.push(...hits);
      }
      const unique = [...new Map(candidates.map((c) => [c.id, c])).values()]
        .filter((j) => {
          if (j.level === 'N3') return false;
          if (VOCAB_MAPPING_DENYLIST.has(`${h.w}|${j.w}`)) return false;
          // Guard epistemic adverbs ("có lẽ", "maybe/perhaps") against matching feasibility "可能"
          if (j.w === '可能' && (/\bcó lẽ\b|\bbiết đâu\b/i.test(h.m) || /\bmaybe\b|\bperhaps\b|\bprobably\b/i.test(h.mEn ?? ''))) {
            return false;
          }
          return true;
        })
        .sort((a, b) => JLPT_ORDER[a.level] - JLPT_ORDER[b.level])
        .slice(0, 1);
      for (const j of unique) {
        addVocabMapping({
          id: `m:${h.id}|${j.id}`,
          hskId: h.id,
          jlptId: j.id,
          kind: 'semantic',
          reason: 'vi_gloss',
          score: 0.78,
        });
      }
    }
  }

  // Curated verified semantic pairs recovered from unmapped HSK <-> JLPT audit
  for (const [zhW, jaW] of CURATED_SEMANTIC_PAIRS) {
    const h = hskByWord.get(zhW);
    const j = jlptByWord.get(jaW);
    if (!h || !j) continue;
    const mid = `m:${h.id}|${j.id}`;
    if (mappingMap.has(mid) || VOCAB_MAPPING_DENYLIST.has(`${zhW}|${jaW}`)) continue;
    addVocabMapping({
      id: mid,
      hskId: h.id,
      jlptId: j.id,
      kind: 'semantic',
      reason: 'semantic_llm',
      score: 0.90,
    });
  }

  // Apply curated distinction notes and calibrated scores across all vocab mappings
  const mappings = [...mappingMap.values()].map((m) => {
    const h = hskByWord.get(m.hskId.replace(/^zh:/, ''));
    const j = jlptByWord.get(m.jlptId.replace(/^ja:/, ''));
    const pairKey = h && j ? `${h.w}|${j.w}` : '';
    const customNote = VOCAB_MAPPING_NOTES[pairKey];
    const customScore = VOCAB_MAPPING_SCORE_OVERRIDES[pairKey];
    return {
      ...m,
      ...(customScore !== undefined ? { score: customScore } : {}),
      ...(customNote ? { note: customNote } : {}),
    };
  });
  for (const m of mappings) {
    const arr = mappingsByHsk.get(m.hskId) ?? [];
    arr.push(m);
    mappingsByHsk.set(m.hskId, arr);
  }

  // Finalize HskWord.mappingStatus and unmappedReason
  let mappedHskCount = 0;
  let unmappedHskCount = 0;
  for (const h of hskList) {
    if (mappedHsk.has(h.id)) {
      h.mappingStatus = 'mapped';
      delete h.unmappedReason;
      mappedHskCount++;
    } else {
      h.mappingStatus = 'unmapped';
      h.unmappedReason =
        h.level === 'HSK 4' || h.level === 'HSK 5' || h.level === 'HSK 6'
          ? 'outside_n5_n4_scope'
          : 'no_n5_n4_equivalent';
      unmappedHskCount++;
    }
  }

  // 5. Build Grammar Datasets (YouTube N5-N4 grammar.json + Coursera HSK 1-6 hsk-grammar.json + GrammarMapping[])
  const ytGrammarByTempId = new Map<string, GrammarEntry>();
  const grammarList: GrammarEntry[] = [];
  for (const g of rawYouTube.grammar) {
    const id = `jg:${g.tempId.replace(/^yg:/, '').replace(/:/g, '-')}`;
    const entry: GrammarEntry = {
      id,
      l: g.source.jlptLevel,
      t: g.t.replace(/案件形/g, '条件形').replace(/chứ(?= từ để hỏi)/g, 'chứa').trim(),
      syn: (g.syn ?? '').replace(/案件形/g, '条件形').trim(),
      ex: (g.ex ?? '').trim(),
      ...(g.note?.trim() ? { note: g.note.trim() } : {}),
      sources: [g.source],
    };
    ytGrammarByTempId.set(g.tempId, entry);
    grammarList.push(entry);
  }

  // 5b. Load & enrich JLPT N3 Grammar (Dũng Mori 158 backbone + Tiếng Nhật Suki Phần 1 enrichment & extras)
  interface RawN3DmItem {
    key: string;
    ch: number;
    lesson: string;
    num: number;
    ts: string;
    slideFile: string;
    t: string;
    syn: string;
    meaningVi: string;
    exJa: string;
    exVi: string;
    note?: string;
  }
  interface RawN3DmFile {
    channel: string;
    title: string;
    fileName: string;
    items: RawN3DmItem[];
  }
  interface RawN3SukiItem {
    key: string;
    ts: string;
    slideFile: string;
    t: string;
    syn: string;
    meaningVi: string;
    note?: string;
    examples: Array<{ ja: string; vi: string }>;
  }
  interface RawN3SukiFile {
    channel: string;
    title: string;
    fileName: string;
    items: RawN3SukiItem[];
  }

  const [rawN3Dm, rawN3Suki] = await Promise.all([
    readJsonIfExists<RawN3DmFile>(join(RAW_DIR, 'youtube/slide-knowledge/n3/dung-mori.json')),
    readJsonIfExists<RawN3SukiFile>(join(RAW_DIR, 'youtube/slide-knowledge/n3/suki-part1.json')),
  ]);
  const n3EntryByRef = new Map<string, GrammarEntry>();
  const n3LessonsPlan: Array<{
    id: string;
    ch: number;
    lesson: string;
    title: string;
    grammarIds: string[];
    sourceLabel: string;
  }> = [];

  if (rawN3Dm && rawN3Suki) {
    const sukiByKey = new Map<string, RawN3SukiItem>(rawN3Suki.items.map((it) => [it.key, it]));
    const dmLessonBuckets = new Map<string, { ch: number; lesson: string; grammarIds: string[] }>();
    const makeDmSource = (item: RawN3DmItem): YouTubeSourceRef => ({
      playlistId: 'local-n3-dung-mori',
      playlistTitle: rawN3Dm.title,
      jlptLevel: 'N3',
      kind: 'grammar',
      videoIndex: 1,
      videoId: `dm-n3-${item.key.replace(/[^a-z0-9]/gi, '-')}`,
      videoTitle: `Dũng Mori N3 · Chương ${item.ch} Bài ${item.lesson} (${item.ts})`,
      videoUrl: '',
      channel: 'Dũng Mori',
      timestamp: item.ts,
      extractionMethod: 'video_frames',
    });
    const makeSukiSource = (item: RawN3SukiItem): YouTubeSourceRef => ({
      playlistId: 'local-n3-suki-part1',
      playlistTitle: rawN3Suki.title,
      jlptLevel: 'N3',
      kind: 'grammar',
      videoIndex: 2,
      videoId: `suki-n3-${item.key.replace(/[^a-z0-9]/gi, '-')}`,
      videoTitle: `Tiếng Nhật Suki N3 · Phần 1 (${item.ts})`,
      videoUrl: '',
      channel: 'Tiếng Nhật Suki',
      timestamp: item.ts,
      extractionMethod: 'video_frames',
    });
    const cleanSukiTitle = (t: string): string =>
      t
        .replace(/^Các mẫu câu với\s+/, '')
        .replace(/^Các cách dùng của\s+/, '')
        .replace(/\s*\(Cấu trúc\s*\d+[^)]*\)\s*$/i, '')
        .trim();

    for (const item of rawN3Dm.items) {
      const patch = DM_SLIDE_PATCHES[item.key];
      const slug = item.key.toLowerCase().replace('#', '-').replace(/\./g, '-');
      const id = `jg:n3-dm-${slug}`;
      const title = (patch?.t ?? item.t).trim();
      const syn = (patch?.syn ?? item.syn ?? '').trim();
      const exJa = (patch?.exJa ?? item.exJa ?? '').trim();
      const hasSlideVi = Boolean(item.exVi?.trim());
      const viFromPatch = patch?.exVi ?? DM_VI_TRANSLATIONS[item.key];
      assert.ok(hasSlideVi || Boolean(viFromPatch), `Missing Vietnamese translation for Dũng Mori item ${item.key}`);
      const exVi = (hasSlideVi ? item.exVi : viFromPatch!).trim();

      const exLines: string[] = [];
      if (item.meaningVi?.trim()) exLines.push(`Nghĩa: ${item.meaningVi.trim()}`);
      if (exJa) {
        const jaParts = exJa.split('\n').map((s) => s.trim()).filter(Boolean);
        const viParts = exVi.split(/\s*\/\s*|\n/).map((s) => s.trim()).filter(Boolean);
        if (jaParts.length === viParts.length && jaParts.length > 1) {
          jaParts.forEach((jp, idx) => exLines.push(`${jp}\n→ ${viParts[idx]}`));
        } else {
          exLines.push(`${exJa}\n→ ${exVi}`);
        }
      }

      const sources: YouTubeSourceRef[] = [makeDmSource(item)];
      const noteParts: string[] = [];
      const cleanDmNote = (raw?: string): string => {
        if (!raw?.trim()) return '';
        let s = raw
          .replace(/\s*\([^)]*(?:s_\d+|idx_\d+|from idx)[^)]*\)/gi, '')
          .replace(/Chú thích từ vựng ở khung trước\s*:\s*/gi, 'Từ vựng: ')
          .trim();
        if (
          /^(?:No TOC|TOC\b|Bottom banner|Intro slide|Slide\b|Bút đỏ|Ghi chú viết tay|Pen:|Aい bị gạch|Vます bị gạch|Vない bị gạch|\*しないでいる.*pen note)/i.test(
            s,
          )
        ) {
          // Keep genuine learner equivalents buried after ":" when present
          if (/大学院:\s*Cao học/i.test(s)) return 'Từ vựng: 大学院 (cao học).';
          if (/それって\s*=\s*それは/.test(s)) return 'Ghi chú: それって = それは.';
          if (/ずに\s*=\s*ないで/.test(s)) return 'Lưu ý: 〜ずに = 〜ないで.';
          if (/かのような N/.test(s)) return 'Thường đi kèm まるで…; かのような + N, かのように + V/A (gần nghĩa よう／みたい).';
          if (/N có thể là danh từ chỉ người/.test(s)) return 'Lưu ý: N có thể là danh từ chỉ người.';
          if (/〜ず\s*=\s*ないで/.test(s)) return 'Ngoại lệ: しないでいる → せずにいる (〜ず = 〜ないで).';
          return '';
        }
        return s;
      };
      const dmNoteCleaned = cleanDmNote(item.note);
      if (dmNoteCleaned) noteParts.push(dmNoteCleaned);
      if (patch?.noteAppend) noteParts.push(patch.noteAppend);

      const sukiKeys = DM_TO_SUKI_ENRICHMENT[item.key] ?? [];
      let enrichedFromSuki = false;
      for (const sk of sukiKeys) {
        const sItem = sukiByKey.get(sk);
        if (!sItem) continue;
        enrichedFromSuki = true;
        sources.push(makeSukiSource(sItem));
        const extraEx = sItem.examples.slice(0, 2);
        for (const e of extraEx) {
          if (e.ja?.trim() && e.vi?.trim()) {
            exLines.push(`${e.ja.trim()}\n→ ${e.vi.trim()}`);
          }
        }
        if (sItem.note?.trim()) {
          const cleanNote = sItem.note.replace(/\s*\(từ s_\d+[^)]*\)/gi, '').trim();
          if (cleanNote.length > 0 && cleanNote.length <= 280) noteParts.push(cleanNote);
        }
      }

      const provTags: string[] = [];
      if (!hasSlideVi) provTags.push('biên dịch ví dụ bổ sung từ slide Dũng Mori');
      if (enrichedFromSuki) provTags.push('bổ sung ví dụ từ Tiếng Nhật Suki');
      if (provTags.length > 0) noteParts.push(`Nguồn xử lý: ${provTags.join(' · ')}.`);

      const entry: GrammarEntry = {
        id,
        l: 'N3',
        t: title,
        syn,
        ex: exLines.join('\n'),
        ...(noteParts.length > 0 ? { note: noteParts.join(' | ') } : {}),
        sources,
      };
      grammarList.push(entry);
      n3EntryByRef.set(item.key, entry);

      let b = dmLessonBuckets.get(item.lesson);
      if (!b) {
        b = { ch: item.ch, lesson: item.lesson, grammarIds: [] };
        dmLessonBuckets.set(item.lesson, b);
      }
      b.grammarIds.push(id);
    }

    for (const b of dmLessonBuckets.values()) {
      const lessonSlug = b.lesson.replace(/\./g, '-');
      n3LessonsPlan.push({
        id: `jlpt:n3:dm-${lessonSlug}`,
        ch: b.ch,
        lesson: b.lesson,
        title: DM_LESSON_TITLES[b.lesson] ?? `Bài ${b.lesson}`,
        grammarIds: b.grammarIds,
        sourceLabel: `Dũng Mori · Ch.${b.ch} Bài ${b.lesson}`,
      });
    }

    // Add unique Suki-only N3 grammar patterns in 2 compact supplementary packs
    for (const grp of SUKI_EXTRA_GROUPS) {
      const grammarIds: string[] = [];
      for (const sk of grp.keys) {
        const sItem = sukiByKey.get(sk);
        assert.ok(sItem, `Missing Suki extra key: ${sk}`);
        const num = sk.replace('suki:', '');
        const id = `jg:n3-suki-${num}`;
        const exLines: string[] = [];
        if (sItem.meaningVi?.trim()) exLines.push(`Nghĩa: ${sItem.meaningVi.trim()}`);
        for (const e of sItem.examples.slice(0, 3)) {
          if (e.ja?.trim() && e.vi?.trim()) exLines.push(`${e.ja.trim()}\n→ ${e.vi.trim()}`);
        }
        const sources: YouTubeSourceRef[] = [makeSukiSource(sItem)];
        const noteParts: string[] = [];
        if (sItem.note?.trim()) {
          noteParts.push(sItem.note.replace(/\s*\([^)]*s_\d+[^)]*\)/gi, '').trim());
        }
        // Pull companion slide examples for multi-part Suki items (32 -> 31, 82/83 -> 81)
        const companions: Record<string, string[]> = {
          'suki:31': ['suki:32'],
          'suki:81': ['suki:82', 'suki:83'],
        };
        for (const ck of companions[sk] ?? []) {
          const cItem = sukiByKey.get(ck);
          if (!cItem) continue;
          sources.push(makeSukiSource(cItem));
          for (const e of cItem.examples.slice(0, 2)) {
            if (e.ja?.trim() && e.vi?.trim()) exLines.push(`${e.ja.trim()}\n→ ${e.vi.trim()}`);
          }
        }
        noteParts.push('Nguồn xử lý: video_frames từ Tiếng Nhật Suki (Phần 1).');

        const entry: GrammarEntry = {
          id,
          l: 'N3',
          t: cleanSukiTitle(sItem.t),
          syn: (sItem.syn ?? '').trim(),
          ex: exLines.join('\n'),
          note: noteParts.join(' | '),
          sources,
        };
        grammarList.push(entry);
        n3EntryByRef.set(sk, entry);
        grammarIds.push(id);
      }
      n3LessonsPlan.push({
        id: `jlpt:n3:${grp.slug}`,
        ch: grp.ch,
        lesson: grp.lesson,
        title: grp.title,
        grammarIds,
        sourceLabel: `Tiếng Nhật Suki · ${grp.lesson}`,
      });
    }
  }

  const courseraGrammarByTempId = new Map<string, HskGrammarEntry>();
  const hskGrammarList: HskGrammarEntry[] = [];
  const emittedSlideGrammarKeys = new Set<string>();
  const slideGrammarAttachments: Array<{ source: CourseraSourceRef; hgId: string }> = [];

  const emitSlideGrammarForKey = (skKey: string, sk: RawSlideKnowledge) => {
    if (emittedSlideGrammarKeys.has(skKey) || !sk.grammarFromSlides?.length) return;
    emittedSlideGrammarKeys.add(skKey);
    const slideSource = slideSourceByKey.get(skKey)!;
    sk.grammarFromSlides.forEach((sg, idx) => {
      const tempId = `slide:${sk.courseSlug}:${sk.itemId}:${idx + 1}`;
      const id = `hg:slide-${sk.courseSlug}-${sk.itemId}-${idx + 1}`;
      const examples = (sg.examples ?? []).filter((ex) => ex.zh?.trim());
      const cLines = examples.map(
        (ex) =>
          `${ex.zh.trim()}${ex.p?.trim() ? ` (${ex.p.trim()})` : ''}${ex.vi?.trim() ? ` — ${ex.vi.trim()}` : ex.en?.trim() ? ` — ${ex.en.trim()}` : ''}`,
      );
      const entry: HskGrammarEntry = {
        id,
        l: sk.hskLevel,
        t: sg.t.trim(),
        ...(sg.structure?.trim() ? { kw: sg.structure.trim() } : {}),
        ...(sg.useVi?.trim() ? { use: cleanCourseraViGloss(sg.useVi, '') } : {}),
        c: cLines,
        ...(examples.length > 0 ? { examples } : {}),
        ...(sg.timeLabel?.trim() ? { timeLabel: sg.timeLabel.trim() } : {}),
        extractedFromSlides: true,
        mappingStatus: 'unmapped',
        sources: [slideSource],
      };
      courseraGrammarByTempId.set(tempId, entry);
      hskGrammarList.push(entry);
      slideGrammarAttachments.push({ source: slideSource, hgId: id });
    });
  };

  for (const g of rawCoursera.grammar) {
    const skKey = `${g.source.courseSlug}|${g.source.itemId}`;
    const sk = slideKnowledgeByKey.get(skKey);
    if (sk && sk.grammarFromSlides && sk.grammarFromSlides.length > 0) {
      emitSlideGrammarForKey(skKey, sk);
      continue;
    }

    const id = `hg:${g.tempId.replace(/^cg:/, '').replace(/:/g, '-')}`;
    const cLines = [...(g.examples ?? []).map((x) => x.trim()).filter(Boolean)];
    if (g.notes?.trim() && !cLines.includes(g.notes.trim())) cLines.push(g.notes.trim());
    const entry: HskGrammarEntry = {
      id,
      l: g.source.hskLevel,
      t: g.t.trim(),
      ...(g.structure?.trim() ? { kw: g.structure.trim() } : {}),
      ...(g.use?.trim() ? { use: cleanCourseraViGloss(g.use, '') } : {}),
      c: cLines,
      mappingStatus: 'unmapped',
      sources: [g.source],
    };
    courseraGrammarByTempId.set(g.tempId, entry);
    hskGrammarList.push(entry);
  }
  // Emit slide grammar for lessons absent from rawCoursera.grammar (e.g. rescued or transcript-empty lectures)
  for (const [skKey, sk] of slideKnowledgeByKey) {
    emitSlideGrammarForKey(skKey, sk);
  }

  const grammarMappings: GrammarMapping[] = [];
  const grammarMappingsByHsk = new Map<string, GrammarMapping[]>();
  const mappedHskGrammarIds = new Set<string>();
  const seenGmIds = new Set<string>();

  for (const spec of GRAMMAR_CORRESPONDENCES) {
    const specPairKey = `${spec.hskTempId}|${spec.jlptTempId}`;
    if (GRAMMAR_MAPPING_REMOVALS.has(spec.hskTempId) || GRAMMAR_MAPPING_REMOVALS.has(specPairKey)) {
      continue;
    }
    const targetFix = GRAMMAR_TARGET_FIXES[spec.hskTempId];
    const patch = GRAMMAR_MAPPING_PATCHES[specPairKey] ?? GRAMMAR_MAPPING_PATCHES[spec.hskTempId];
    const hg = courseraGrammarByTempId.get(spec.hskTempId);
    const resolvedJlptTempId = targetFix?.jlptTempId ?? N5_GRAMMAR_REMAP[spec.jlptTempId] ?? spec.jlptTempId;
    const jg = ytGrammarByTempId.get(resolvedJlptTempId);
    assert.ok(hg, `Missing HSK grammar tempId in correspondence: ${spec.hskTempId}`);
    assert.ok(jg, `Missing JLPT grammar tempId in correspondence: ${resolvedJlptTempId} (from ${spec.jlptTempId})`);
    const gmId = `gm:${hg.id}|${jg.id}`;
    if (seenGmIds.has(gmId)) continue;
    seenGmIds.add(gmId);
    const gm: GrammarMapping = {
      id: gmId,
      hskGrammarId: hg.id,
      jlptGrammarId: jg.id,
      kind: targetFix?.kind ?? patch?.kind ?? spec.kind,
      score: targetFix?.score ?? patch?.score ?? spec.score,
      note: targetFix?.note ?? patch?.note ?? spec.note,
    };
    grammarMappings.push(gm);
    mappedHskGrammarIds.add(hg.id);
    const arr = grammarMappingsByHsk.get(hg.id) ?? [];
    arr.push(gm);
    grammarMappingsByHsk.set(hg.id, arr);
  }

  // Append curated HSK 3–6 <-> JLPT N3 grammar mappings
  const hskGrammarById = new Map<string, HskGrammarEntry>(hskGrammarList.map((g) => [g.id, g]));
  for (const spec of N3_GRAMMAR_MAPPINGS) {
    const hg = hskGrammarById.get(spec.hskGrammarId);
    const jg = n3EntryByRef.get(spec.n3Ref);
    assert.ok(hg, `Missing HSK grammar id in N3 mapping: ${spec.hskGrammarId}`);
    assert.ok(jg, `Missing N3 grammar ref in N3 mapping: ${spec.n3Ref}`);
    const gmId = `gm:${hg.id}|${jg.id}`;
    if (seenGmIds.has(gmId)) continue;
    seenGmIds.add(gmId);
    const gm: GrammarMapping = {
      id: gmId,
      hskGrammarId: hg.id,
      jlptGrammarId: jg.id,
      kind: spec.kind,
      score: spec.score,
      note: spec.note,
    };
    grammarMappings.push(gm);
    mappedHskGrammarIds.add(hg.id);
    const arr = grammarMappingsByHsk.get(hg.id) ?? [];
    arr.push(gm);
    grammarMappingsByHsk.set(hg.id, arr);
  }

  let mappedHskGrammarCount = 0;
  let unmappedHskGrammarCount = 0;
  for (const hg of hskGrammarList) {
    if (mappedHskGrammarIds.has(hg.id)) {
      hg.mappingStatus = 'mapped';
      delete hg.unmappedReason;
      mappedHskGrammarCount++;
    } else {
      hg.mappingStatus = 'unmapped';
      hg.unmappedReason =
        hg.l === 'HSK 4' || hg.l === 'HSK 5' || hg.l === 'HSK 6'
          ? 'outside_n5_n4_scope'
          : 'no_n5_n4_equivalent';
      unmappedHskGrammarCount++;
    }
  }

  const byKind = { cognate: 0, false_friend: 0, semantic: 0 };
  for (const m of mappings) {
    if (m.kind === 'cognate' || m.kind === 'false_friend' || m.kind === 'semantic') byKind[m.kind]++;
  }

  const generatedAt = new Date().toISOString();

  const hankanDataset: HankanDataset = {
    version: 3,
    generatedAt,
    stats: {
      hskCount: hskList.length,
      jlptCount: jlptList.length,
      mappingCount: mappings.length,
      mappedHskCount,
      unmappedHskCount,
      mappedJlptCount: mappedJlpt.size,
      byKind,
      hskGrammarCount: hskGrammarList.length,
      jlptGrammarCount: grammarList.length,
      grammarMappingCount: grammarMappings.length,
      mappedHskGrammarCount,
      unmappedHskGrammarCount,
    },
    hsk: hskList,
    jlpt: jlptList,
    mappings,
    grammarMappings,
  };

  // 6. Build CurriculumDataset (version: 2, 6 stages = HSK 1..6, organized by Coursera course/module/lesson)
  interface GroupedLessonBucket {
    courseSlug: CourseraSourceRef['courseSlug'];
    hskLevel: HskLevel;
    moduleIndex: number;
    lessonIndex: number;
    lessonTitle: string;
    primarySource: CourseraSourceRef;
    slideKnowledge?: RawSlideKnowledge;
    vocabIds: string[];
    grammarIds: string[];
  }

  const buckets = new Map<string, GroupedLessonBucket>();
  const ensureBucket = (source: CourseraSourceRef): GroupedLessonBucket => {
    const normTitle = source.lessonTitle.replace(/\s+/g, ' ').trim();
    const key = `${source.courseSlug}|m${String(source.moduleIndex).padStart(2, '0')}|${normTitle}`;
    let b = buckets.get(key);
    if (!b) {
      b = {
        courseSlug: source.courseSlug,
        hskLevel: source.hskLevel,
        moduleIndex: source.moduleIndex,
        lessonIndex: source.lessonIndex,
        lessonTitle: normTitle,
        primarySource: { ...source, lessonTitle: normTitle },
        vocabIds: [],
        grammarIds: [],
      };
      buckets.set(key, b);
    } else if (source.extractionMethod === 'reading' && b.primarySource.extractionMethod !== 'reading') {
      b.primarySource = { ...source, lessonTitle: normTitle };
      b.lessonIndex = Math.min(b.lessonIndex, source.lessonIndex);
    } else {
      b.lessonIndex = Math.min(b.lessonIndex, source.lessonIndex);
    }
    return b;
  };

  for (const v of rawCoursera.vocab) {
    const w = v.w?.trim();
    if (!w) continue;
    const hId = `zh:${w}`;
    const b = ensureBucket(v.source);
    if (!b.vocabIds.includes(hId)) b.vocabIds.push(hId);
  }
  for (const att of slideVocabAttachments) {
    const b = ensureBucket(att.source);
    if (!b.vocabIds.includes(att.hskId)) b.vocabIds.push(att.hskId);
  }
  for (const g of rawCoursera.grammar) {
    const hg = courseraGrammarByTempId.get(g.tempId);
    if (!hg) continue;
    const b = ensureBucket(g.source);
    if (!b.grammarIds.includes(hg.id)) b.grammarIds.push(hg.id);
  }
  for (const att of slideGrammarAttachments) {
    const b = ensureBucket(att.source);
    if (!b.grammarIds.includes(att.hgId)) b.grammarIds.push(att.hgId);
  }
  for (const [key, sk] of slideKnowledgeByKey) {
    const slideSource = slideSourceByKey.get(key)!;
    const b = ensureBucket(slideSource);
    b.slideKnowledge = sk;
    b.primarySource = { ...slideSource, lessonTitle: b.lessonTitle };
  }

  const buildHanziCardsForChars = (words: HskWord[]): { leadChars: string[]; hanzi: CurriculumHanziCard[] } => {
    const counts = new Map<string, { simp: string; trad: string; jp: string; count: number; differs: boolean }>();
    for (const h of words) {
      const seenInWord = new Set<string>();
      for (const ch of extractCjkChars(cleanWordKey(h.w))) {
        const canon = toCanonical(ch, false);
        if (!canon || seenInWord.has(canon)) continue;
        seenInWord.add(canon);
        const trad = toTrad(ch);
        const simp = toSimpChar(trad);
        const jp = tradToShinjitai.get(trad) ?? (kanjiByChar.has(ch) ? ch : trad);
        const prev = counts.get(canon);
        if (prev) {
          prev.count++;
        } else {
          counts.set(canon, {
            simp,
            trad,
            jp,
            count: 1,
            differs: simp !== trad || jp !== trad || simp !== jp,
          });
        }
      }
    }
    const ranked = [...counts.values()]
      .sort((a, b) => b.count - a.count || Number(b.differs) - Number(a.differs) || a.simp.localeCompare(b.simp))
      .slice(0, 8);
    const leadChars = ranked.slice(0, 3).map((x) => x.simp);
    const hanzi: CurriculumHanziCard[] = ranked.map((x) => {
      const kEntry = kanjiByChar.get(x.jp) ?? kanjiByChar.get(x.trad) ?? kanjiByChar.get(x.simp);
      const hv = (() => {
        if (kEntry?.hv) return kEntry.hv.split(/[,;/]/)[0].trim().toLowerCase();
        const km = kanjiMap.get(x.jp) ?? kanjiMap.get(x.trad) ?? kanjiMap.get(x.simp);
        if (km) return km;
        const hz = rawHanzi[x.simp] ?? rawHanzi[x.trad] ?? rawHanzi[x.jp];
        if (typeof hz === 'string') return hz.split(/[.,;/]/)[0].trim().toLowerCase();
        if (hz) return (Object.values(hz)[0] ?? '').split(/[.,;/]/)[0].trim().toLowerCase();
        return '';
      })();
      const meaning = extractKanjiShortMeaning(kEntry?.d);
      return {
        simp: x.simp,
        trad: x.trad,
        jp: x.jp,
        hv,
        ...(kEntry?.on ? { on: kEntry.on } : {}),
        ...(kEntry?.kun ? { kun: kEntry.kun } : {}),
        ...(meaning ? { meaning } : {}),
      };
    });
    return { leadChars, hanzi };
  };

  const CHUNK_VOCAB_LIMIT = 35;
  const CHUNK_SIZE = 30;
  const stages: CurriculumStage[] = [];
  const usedLessonIds = new Set<string>();
  let totalLessons = 0;
  let totalVocabItems = 0;
  let totalMappedVocab = 0;
  let totalUnmappedVocab = 0;
  let totalGrammarItems = 0;
  let totalMappedGrammar = 0;
  let totalUnmappedGrammar = 0;

  const levels: HskLevel[] = ['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6'];
  for (let idx = 0; idx < levels.length; idx++) {
    const hskLevel = levels[idx];
    const stageId = (idx + 1) as CurriculumStageId;
    const stageBuckets = [...buckets.values()]
      .filter((b) => b.hskLevel === hskLevel)
      .sort(
        (a, b) =>
          COURSE_ORDER[a.courseSlug] - COURSE_ORDER[b.courseSlug] ||
          a.moduleIndex - b.moduleIndex ||
          a.lessonIndex - b.lessonIndex ||
          a.lessonTitle.localeCompare(b.lessonTitle),
      );

    const courseSlugs = [...new Set(stageBuckets.map((b) => b.courseSlug))];
    const lessons: CurriculumLesson[] = [];

    for (const b of stageBuckets) {
      // Keep single Coursera video lectures 1-to-1 with one lesson card up to 60 slide words
      const chunkLimit = b.slideKnowledge ? 60 : CHUNK_VOCAB_LIMIT;
      const vocabChunks: string[][] =
        b.vocabIds.length > chunkLimit
          ? Array.from({ length: Math.ceil(b.vocabIds.length / CHUNK_SIZE) }, (_, ci) =>
              b.vocabIds.slice(ci * CHUNK_SIZE, (ci + 1) * CHUNK_SIZE),
            )
          : [b.vocabIds];

      for (let ci = 0; ci < vocabChunks.length; ci++) {
        const chunkVocabIds = vocabChunks[ci];
        const chunkGrammarIds = ci === 0 ? b.grammarIds : [];
        const baseId = `hsk${stageId}-${b.courseSlug}-m${String(b.moduleIndex).padStart(2, '0')}-l${String(b.lessonIndex).padStart(2, '0')}`;
        let lessonId = vocabChunks.length > 1 ? `${baseId}-p${String(ci + 1).padStart(2, '0')}` : baseId;
        let suffix = 2;
        while (usedLessonIds.has(lessonId)) {
          lessonId = `${baseId}-v${suffix++}`;
        }
        usedLessonIds.add(lessonId);

        const vocabItems: CurriculumVocabItem[] = chunkVocabIds.map((hskId) => {
          const ms = mappingsByHsk.get(hskId) ?? [];
          const status: MappingStatus = ms.length > 0 ? 'mapped' : 'unmapped';
          if (status === 'mapped') totalMappedVocab++;
          else totalUnmappedVocab++;
          totalVocabItems++;
          const hw = hskByWord.get(hskId.replace(/^zh:/, ''));
          const slideSense = lessonSenseByKey.get(`${b.courseSlug}|${b.primarySource.itemId}|${hskId}`);
          const manualOverride = LESSON_SENSE_OVERRIDES[`${lessonId}|${hskId}`];
          // Emit per-lesson sense when manually overridden or when Coursera slide teaches a distinct polysemous sense
          const showLessonSense = Boolean(
            manualOverride ||
              (slideSense &&
                hw &&
                ((slideSense.p && hw.p.includes('/') && slideSense.p.toLowerCase() !== hw.p.toLowerCase()) ||
                  (slideSense.m &&
                    !hasViSemanticOverlap(slideSense.m, hw.m.split(/[;；]/)[0] ?? hw.m) &&
                    slideSense.m.toLowerCase() !== hw.m.toLowerCase()))),
          );
          const effP = manualOverride?.p ?? (showLessonSense ? slideSense?.p : undefined);
          const effM = manualOverride?.m ?? (showLessonSense ? slideSense?.m : undefined);
          const effMEn = manualOverride?.mEn ?? (showLessonSense ? slideSense?.mEn : undefined);
          return {
            hskId,
            mappingIds: ms.map((m) => m.id),
            mappingStatus: status,
            ...(effP ? { lessonP: sanitizePinyin(effP) } : {}),
            ...(effM ? { lessonM: effM } : {}),
            ...(effMEn ? { lessonMEn: effMEn } : {}),
          };
        });

        const grammarItems: CurriculumGrammarItem[] = chunkGrammarIds.map((hskGrammarId) => {
          const gms = grammarMappingsByHsk.get(hskGrammarId) ?? [];
          const status: MappingStatus = gms.length > 0 ? 'mapped' : 'unmapped';
          if (status === 'mapped') totalMappedGrammar++;
          else totalUnmappedGrammar++;
          totalGrammarItems++;
          return {
            hskGrammarId,
            grammarMappingIds: gms.map((gm) => gm.id),
            mappingStatus: status,
          };
        });

        const chunkWords = chunkVocabIds.map((id) => hskByWord.get(id.replace(/^zh:/, ''))!).filter(Boolean);
        const { leadChars, hanzi } = buildHanziCardsForChars(chunkWords);
        const title =
          vocabChunks.length > 1 ? `${b.lessonTitle} (Phần ${ci + 1}/${vocabChunks.length})` : b.lessonTitle;
        const mappedV = vocabItems.filter((v) => v.mappingStatus === 'mapped').length;
        const mappedG = grammarItems.filter((g) => g.mappingStatus === 'mapped').length;
        const slideDialogues = ci === 0 ? b.slideKnowledge?.dialoguesFromSlides?.filter((d) => d.lines?.length > 0) : undefined;
        const parts: string[] = [b.primarySource.moduleTitle];
        if (vocabItems.length > 0) parts.push(`${vocabItems.length} từ (${mappedV} map JLPT)`);
        if (grammarItems.length > 0) parts.push(`${grammarItems.length} ngữ pháp (${mappedG} map JLPT)`);
        if (slideDialogues && slideDialogues.length > 0) parts.push(`${slideDialogues.length} hội thoại`);

        lessons.push({
          id: lessonId,
          stage: stageId,
          hskLevel,
          title,
          subtitle: parts.join(' · '),
          source: b.primarySource,
          ...(b.slideKnowledge ? { extractedFromSlides: true } : {}),
          leadChars,
          vocabItems,
          grammarItems,
          hanzi,
          ...(slideDialogues && slideDialogues.length > 0 ? { slideDialogues } : {}),
        });
      }
    }

    totalLessons += lessons.length;
    stages.push({
      id: stageId,
      title: hskLevel,
      subtitle: STAGE_SUBTITLES[hskLevel],
      hskLevel,
      courseSlugs,
      lessons,
    });
  }

  // Append restored Coursera raw drops onto their exact existing target lessons (zero lesson ID shifts)
  const lessonById = new Map<string, CurriculumLesson>(
    stages.flatMap((s) => s.lessons).map((l) => [l.id, l]),
  );
  for (const r of COURSERA_RESTORED_OCCURRENCES) {
    const lesson = lessonById.get(r.targetLessonId);
    assert.ok(lesson, `Restored occurrence targetLessonId not found: ${r.targetLessonId}`);
    const hskId = `zh:${r.w}`;
    if (lesson.vocabItems.some((v) => v.hskId === hskId)) continue;
    const ms = mappingsByHsk.get(hskId) ?? [];
    const status: MappingStatus = ms.length > 0 ? 'mapped' : 'unmapped';
    if (status === 'mapped') totalMappedVocab++;
    else totalUnmappedVocab++;
    totalVocabItems++;
    const ov = LESSON_SENSE_OVERRIDES[`${lesson.id}|${hskId}`];
    lesson.vocabItems.push({
      hskId,
      mappingIds: ms.map((m) => m.id),
      mappingStatus: status,
      ...(ov?.p ? { lessonP: sanitizePinyin(ov.p) } : {}),
      ...(ov?.m ? { lessonM: ov.m } : {}),
      ...(ov?.mEn ? { lessonMEn: ov.mEn } : {}),
    });
    const mappedV = lesson.vocabItems.filter((v) => v.mappingStatus === 'mapped').length;
    const mappedG = lesson.grammarItems.filter((g) => g.mappingStatus === 'mapped').length;
    const parts: string[] = [lesson.source.moduleTitle];
    if (lesson.vocabItems.length > 0) parts.push(`${lesson.vocabItems.length} từ (${mappedV} map JLPT)`);
    if (lesson.grammarItems.length > 0) parts.push(`${lesson.grammarItems.length} ngữ pháp (${mappedG} map JLPT)`);
    if (lesson.slideDialogues && lesson.slideDialogues.length > 0) parts.push(`${lesson.slideDialogues.length} hội thoại`);
    lesson.subtitle = parts.join(' · ');
  }

  // Compute monotonic DP alignment interleaving Minna N5 (L1..25) -> HSK 1..3 and N4 (L26..50) -> HSK 3..4
  const hskById = new Map<string, HskWord>(hskList.map((h) => [h.id, h]));
  const jlptById = new Map<string, JlptWord>(jlptList.map((j) => [j.id, j]));
  const vocabMapById = new Map<string, VocabMapping>(mappings.map((m) => [m.id, m]));
  const gmMapById = new Map<string, GrammarMapping>(grammarMappings.map((gm) => [gm.id, gm]));
  const jgById = new Map<string, GrammarEntry>(grammarList.map((g) => [g.id, g]));

  const coreHsk14Lessons = stages
    .filter((s) => s.id <= 4)
    .flatMap((s) => s.lessons.filter((l) => l.source.moduleIndex !== 14));
  const overlap: Array<Array<{ v: number; g: number; score: number; samplePairs: string[] }>> =
    Array.from({ length: 50 }, () =>
      Array.from({ length: coreHsk14Lessons.length }, () => ({ v: 0, g: 0, score: 0, samplePairs: [] })),
    );

  coreHsk14Lessons.forEach((l, hi) => {
    const seenV = new Set<string>();
    const seenG = new Set<string>();
    for (const vi of l.vocabItems) {
      const h = hskById.get(vi.hskId);
      for (const mid of vi.mappingIds) {
        const m = vocabMapById.get(mid);
        const j = m ? jlptById.get(m.jlptId) : undefined;
        if (!h || !j) continue;
        for (const src of j.sources) {
          if (!src.minnaLesson || src.minnaLesson < 1 || src.minnaLesson > 50) continue;
          const key = `${src.minnaLesson}|${vi.hskId}`;
          if (seenV.has(key)) continue;
          seenV.add(key);
          const cell = overlap[src.minnaLesson - 1][hi];
          cell.v++;
          if (cell.samplePairs.length < 3) cell.samplePairs.push(`${h.w}↔${j.w}`);
        }
      }
    }
    for (const gi of l.grammarItems) {
      for (const gmid of gi.grammarMappingIds) {
        const gm = gmMapById.get(gmid);
        const jg = gm ? jgById.get(gm.jlptGrammarId) : undefined;
        if (!jg) continue;
        for (const src of jg.sources) {
          if (!src.minnaLesson || src.minnaLesson < 1 || src.minnaLesson > 50) continue;
          const key = `${src.minnaLesson}|${gi.hskGrammarId}`;
          if (seenG.has(key)) continue;
          seenG.add(key);
          overlap[src.minnaLesson - 1][hi].g++;
        }
      }
    }
    for (let ml = 0; ml < 50; ml++) {
      overlap[ml][hi].score = overlap[ml][hi].v * 1.5 + overlap[ml][hi].g * 4;
    }
  });

  const alignMonotonic = (minnaStart: number, minnaEnd: number, hskStart: number, hskEnd: number): number[] => {
    const M = minnaEnd - minnaStart + 1;
    const H = hskEnd - hskStart + 1;
    assert.ok(H >= M, `Need HSK window (${H}) >= Minna range (${M})`);
    const NEG = -1e9;
    const dp = Array.from({ length: M }, () => Array<number>(H).fill(NEG));
    const prev = Array.from({ length: M }, () => Array<number>(H).fill(-1));
    const idealStep = (H - 1) / Math.max(1, M - 1);

    for (let h = 0; h < H; h++) {
      dp[0][h] = overlap[minnaStart - 1][hskStart + h].score - h * 0.08;
    }
    for (let m = 1; m < M; m++) {
      const idealH = m * idealStep;
      for (let h = m; h < H; h++) {
        let best = NEG;
        let bestP = -1;
        for (let p = m - 1; p < h; p++) {
          const gap = h - p;
          const gapBonus = gap >= 2 && gap <= 5 ? 0.5 : gap === 1 ? 0 : -0.05 * (gap - 5);
          const cand = dp[m - 1][p] + gapBonus;
          if (cand > best) {
            best = cand;
            bestP = p;
          }
        }
        dp[m][h] = best + overlap[minnaStart - 1 + m][hskStart + h].score - Math.abs(h - idealH) * 0.06;
        prev[m][h] = bestP;
      }
    }
    let bestEnd = M - 1;
    for (let h = M; h < H; h++) {
      if (dp[M - 1][h] > dp[M - 1][bestEnd]) bestEnd = h;
    }
    const out = Array<number>(M).fill(0);
    let cur = bestEnd;
    for (let m = M - 1; m >= 0; m--) {
      out[m] = hskStart + cur;
      cur = prev[m][cur];
    }
    return out;
  };

  const n5EndWindow = Math.min(74, coreHsk14Lessons.length - 26);
  const n5AnchorsIdx = alignMonotonic(1, 25, 0, n5EndWindow);
  const n4AnchorsIdx = alignMonotonic(26, 50, n5AnchorsIdx[24] + 1, coreHsk14Lessons.length - 1);
  const allAnchorIdxs = [...n5AnchorsIdx, ...n4AnchorsIdx];
  const jlptAnchors: JlptPathAnchor[] = allAnchorIdxs.map((hi, i) => {
    const minnaLesson = i + 1;
    const cell = overlap[i][hi];
    return {
      minnaLesson,
      jlptLevel: minnaLesson <= 25 ? 'N5' : 'N4',
      afterHskLessonId: coreHsk14Lessons[hi].id,
      sharedVocab: cell.v,
      sharedGrammar: cell.g,
      samplePairs: cell.samplePairs,
    };
  });
  assert.equal(jlptAnchors.length, 50, 'Expected 50 monotonic JLPT anchors');
  for (let i = 1; i < allAnchorIdxs.length; i++) {
    assert.ok(allAnchorIdxs[i] > allAnchorIdxs[i - 1], `Non-monotonic anchor at Minna L${i + 1}`);
  }

  // Compute monotonic DP alignment interleaving JLPT N3 grammar steps (26 Dũng Mori + 2 Suki packs) across core HSK 4–6
  const coreHsk46Lessons = stages
    .filter((s) => s.id >= 4)
    .flatMap((s) => s.lessons.filter((l) => l.source.moduleIndex !== 14));
  const n3Anchors: N3PathAnchor[] = [];
  if (n3LessonsPlan.length > 0 && coreHsk46Lessons.length >= n3LessonsPlan.length) {
    const n3SetByIdx = n3LessonsPlan.map((p) => new Set(p.grammarIds));
    const n3Overlap = Array.from({ length: n3LessonsPlan.length }, () =>
      Array<number>(coreHsk46Lessons.length).fill(0),
    );
    coreHsk46Lessons.forEach((l, hi) => {
      for (const gi of l.grammarItems) {
        for (const gmid of gi.grammarMappingIds) {
          const gm = gmMapById.get(gmid);
          if (!gm || !gm.jlptGrammarId.startsWith('jg:n3-')) continue;
          n3SetByIdx.forEach((gSet, ni) => {
            if (gSet.has(gm.jlptGrammarId)) n3Overlap[ni][hi]++;
          });
        }
      }
    });

    const M = n3LessonsPlan.length;
    const H = coreHsk46Lessons.length;
    const NEG = -1e9;
    const dp = Array.from({ length: M }, () => Array<number>(H).fill(NEG));
    const prev = Array.from({ length: M }, () => Array<number>(H).fill(-1));
    const idealStep = (H - 1) / Math.max(1, M - 1);
    for (let h = 0; h < H; h++) {
      dp[0][h] = n3Overlap[0][h] * 4 - h * 0.1;
    }
    for (let m = 1; m < M; m++) {
      const idealH = m * idealStep;
      for (let h = m; h < H; h++) {
        let best = NEG;
        let bestP = -1;
        for (let p = m - 1; p < h; p++) {
          const gap = h - p;
          const gapBonus = gap >= 4 && gap <= 8 ? 0.6 : gap >= 2 ? 0.1 : -0.4;
          const cand = dp[m - 1][p] + gapBonus;
          if (cand > best) {
            best = cand;
            bestP = p;
          }
        }
        dp[m][h] = best + n3Overlap[m][h] * 4 - Math.abs(h - idealH) * 0.18;
        prev[m][h] = bestP;
      }
    }
    let bestEnd = M - 1;
    for (let h = M; h < H; h++) {
      if (dp[M - 1][h] > dp[M - 1][bestEnd]) bestEnd = h;
    }
    const chosen = Array<number>(M).fill(0);
    let cur = bestEnd;
    for (let m = M - 1; m >= 0; m--) {
      chosen[m] = cur;
      cur = prev[m][cur];
    }
    for (let i = 1; i < chosen.length; i++) {
      assert.ok(chosen[i] > chosen[i - 1], `Non-monotonic N3 anchor at ${n3LessonsPlan[i].id}`);
    }
    chosen.forEach((hi, ni) => {
      const plan = n3LessonsPlan[ni];
      n3Anchors.push({
        id: plan.id,
        ch: plan.ch,
        lesson: plan.lesson,
        title: plan.title,
        afterHskLessonId: coreHsk46Lessons[hi].id,
        grammarIds: plan.grammarIds,
        sharedGrammar: n3Overlap[ni][hi],
        sourceLabel: plan.sourceLabel,
      });
    });
  }

  const n3VocabAnchors: N3VocabPathAnchor[] = [];
  if (udemyN3Course) {
    const mappedJlptIds = new Set(mappings.map((m) => m.jlptId));
    const n3LessonByNum = new Map(udemyN3Course.lessons.map((l) => [l.lesson, l]));
    for (const plan of N3_VOCAB_ANCHOR_PLANS) {
      const ul = n3LessonByNum.get(plan.lesson);
      assert.ok(ul, `Missing Udemy N3 lesson ${plan.lesson}`);
      const mappedCount = ul.vocab.filter((v) => mappedJlptIds.has(`ja:${v.w.trim()}`)).length;
      n3VocabAnchors.push({
        id: plan.id,
        lesson: ul.lesson,
        jlptLevel: 'N3',
        titleJa: ul.titleJa,
        titleEn: ul.titleEn,
        afterHskLessonId: plan.afterHskLessonId,
        vocabCount: ul.vocab.length,
        mappedHskCount: mappedCount,
      });
    }
  }

  if (udemyN2Course) {
    const mappedJlptIds = new Set(mappings.map((m) => m.jlptId));
    const n2LessonByNum = new Map(udemyN2Course.lessons.map((l) => [l.lesson, l]));
    for (const plan of N2_VOCAB_ANCHOR_PLANS) {
      const ul = n2LessonByNum.get(plan.lesson);
      assert.ok(ul, `Missing Udemy N2 lesson ${plan.lesson}`);
      const mappedCount = ul.vocab.filter((v) => mappedJlptIds.has(`ja:${v.w.trim()}`)).length;
      n3VocabAnchors.push({
        id: plan.id,
        lesson: ul.lesson,
        jlptLevel: 'N2',
        titleJa: ul.titleJa,
        titleEn: ul.titleEn,
        afterHskLessonId: plan.afterHskLessonId,
        vocabCount: ul.vocab.length,
        mappedHskCount: mappedCount,
      });
    }
  }

  const curriculumDataset: CurriculumDataset = {
    version: 2,
    generatedAt,
    totalLessons,
    totalVocabItems,
    totalMappedVocab,
    totalUnmappedVocab,
    totalGrammarItems,
    totalMappedGrammar,
    totalUnmappedGrammar,
    stages,
    jlptAnchors,
    n3VocabAnchors,
    n3Anchors,
  };

  // 7. Integrity assertions before writing
  assert.equal(hankanDataset.version, 3);
  assert.equal(curriculumDataset.version, 2);
  assert.equal(curriculumDataset.stages.length, 6);
  assert.equal(mappedHskCount + unmappedHskCount, hskList.length);
  assert.equal(mappedHskGrammarCount + unmappedHskGrammarCount, hskGrammarList.length);
  assert.ok(grammarMappings.length >= 30, `Expected >= 30 grammar mappings, got ${grammarMappings.length}`);
  assert.ok(mappings.length >= 50, `Expected >= 50 vocab mappings, got ${mappings.length}`);
  const attachedSlideLessons = curriculumDataset.stages
    .flatMap((s) => s.lessons)
    .filter((l) => l.extractedFromSlides);
  assert.equal(
    attachedSlideLessons.length,
    slideKnowledgeByKey.size,
    `Expected ${slideKnowledgeByKey.size} slide-enriched lessons, got ${attachedSlideLessons.length}`,
  );

  // Ground-truth & mandatory regression assertions on vocab, grammar, and mappings
  const findM = (zh: string, ja: string) => mappings.find((m) => m.id === `m:zh:${zh}|ja:${ja}`);
  assert.equal(findM('学校', '学校')?.kind, 'cognate');
  assert.equal(findM('公园', '公園')?.kind, 'cognate');
  assert.equal(findM('图书馆', '図書館')?.kind ?? 'cognate', 'cognate');
  assert.equal(findM('家具', '家具')?.kind, 'cognate');
  assert.equal(findM('猫', '猫')?.kind, 'cognate');
  assert.equal(findM('台风', '台風')?.kind, 'cognate');
  assert.equal(findM('阶段', '階段')?.kind, 'false_friend');
  assert.equal(findM('约束', '約束')?.kind, 'false_friend');
  assert.equal(findM('试验', '試験')?.kind, 'false_friend');
  assert.equal(findM('亲切', '親切')?.kind, 'false_friend');
  assert.equal(findM('趣味', '趣味')?.kind, 'false_friend');
  assert.equal(findM('本', '本')?.kind, 'false_friend');
  assert.ok(findM('阶段', '階段')?.note, 'false_friend must have note');
  assert.equal(findM('不客气', '何も'), undefined);
  assert.equal(findM('吹牛', '上手'), undefined);
  assert.equal(findM('用户', '召し上がる'), undefined);

  // Mandatory Regression Case #1: 点 (diǎn), HSK 1
  const dian = hskByWord.get('点');
  assert.ok(dian && dian.m.includes('giờ') && !dian.m.startsWith('ít'), `Regression #1 failed: 点.m = ${dian?.m}`);
  assert.equal(findM('点', '点')?.kind, 'false_friend');
  assert.ok(findM('点', '点')?.note?.includes('一点儿'), 'Regression #1 failed: 点↔点 note must distinguish 一点儿');
  assert.equal(findM('点', '少し'), undefined, 'Regression #1 failed: 点↔少し must be removed');

  // Mandatory Regression Case #2: 年↔年 cognate vs 丈夫↔丈夫 false_friend control
  assert.equal(findM('年', '年')?.kind, 'cognate', 'Regression #2 failed: 年↔年 must be cognate');
  assert.equal(findM('丈夫', '丈夫')?.kind, 'false_friend', 'Regression #2 control failed: 丈夫↔丈夫 must stay false_friend');

  // Mandatory Regression Case #3: 了↔もう non-1:1 distinction note & calibrated score
  const leMou = findM('了', 'もう');
  assert.ok(leMou && leMou.score <= 0.85, `Regression #3 failed: 了↔もう score should be calibrated, got ${leMou?.score}`);
  assert.ok(
    leMou?.note?.includes('下雨了') && leMou.note.includes('雨が降ってきた') && leMou.note.includes('もう雨が降っている'),
    'Regression #3 failed: 了↔もう must explain 下雨了 / 雨が降ってきた vs もう雨が降っている',
  );

  // Key dictionary & JLPT multi-occurrence regression guards
  assert.equal(hskByWord.get('吃药')?.m, 'uống thuốc');
  assert.ok(!hskByWord.get('无动于衷')?.m.includes('rốn'));
  assert.ok(jlptByWord.get('降ります')?.r.includes('ふります') && jlptByWord.get('降ります')?.r.includes('おります'));
  assert.equal(grammarList.find((g) => g.id === 'jg:n5-1-6')?.syn, 'N2 của N1');

  // Reopened audit regressions: restored Coursera words, 0 stray middle-dot pinyin, exact occurrence count
  assert.ok(hskByWord.has('包括') && hskByWord.has('词汇') && hskByWord.has('视频'), 'Restored HSK5/6 m14 words missing');
  assert.equal(
    hskList.filter((h) => /·/.test(h.p)).length,
    0,
    'Found stray middle-dot · in HSK pinyin',
  );
  assert.equal(curriculumDataset.totalVocabItems, 6845, `Expected 6845 HSK occurrences, got ${curriculumDataset.totalVocabItems}`);

  // Rebuild public/data/hanzii-premium/grammar.json reproducibly from verbatim raw capture (UI kept unmounted)
  interface RawHanziiGrammarVip {
    _id: string;
    id: number;
    level: string;
    queryLevel: string;
    title: string;
    keywords?: string;
    use_for?: string;
    contents: string[];
  }
  interface BuiltHanziiGrammar {
    id: string;
    l: string;
    t: string;
    kw?: string;
    use?: string;
    c: string[];
  }
  const RAW_TO_QUERY_LEVEL: Record<string, string> = {
    B1: 'HSK 3', B2: 'HSK 4', C1: 'HSK 5', C2: 'HSK 6', '高等': 'HSK 7-9', 'Dịch': 'Dịch', 'Li hợp': 'Li hợp',
  };
  const rawVipGrammar = JSON.parse(await readFile(join(RAW_DIR, 'hanzii-grammar-vip.json'), 'utf8')) as RawHanziiGrammarVip[];
  const dedupVip = new Map<string, RawHanziiGrammarVip>();
  for (const entry of rawVipGrammar) {
    const prev = dedupVip.get(entry._id);
    const entryMatches = RAW_TO_QUERY_LEVEL[entry.level] === entry.queryLevel;
    const prevMatches = prev ? RAW_TO_QUERY_LEVEL[prev.level] === prev.queryLevel : false;
    if (!prev || (!prevMatches && entryMatches)) {
      dedupVip.set(entry._id, entry);
    }
  }
  const builtVipById = new Map<string, BuiltHanziiGrammar>();
  const hanziiPremiumGrammar: BuiltHanziiGrammar[] = [];
  for (const entry of dedupVip.values()) {
    const built: BuiltHanziiGrammar = {
      id: entry._id,
      l: entry.queryLevel,
      t: entry.title,
      ...(entry.keywords?.trim() ? { kw: entry.keywords } : {}),
      ...(entry.use_for?.trim() ? { use: entry.use_for } : {}),
      c: [...(entry.contents ?? [])],
    };
    builtVipById.set(built.id, built);
    hanziiPremiumGrammar.push(built);
  }
  for (const mp of HANZII_META_PATCHES) {
    const target = builtVipById.get(mp.id);
    assert.ok(target, `Hanzii meta patch target missing: ${mp.id}`);
    const cur = target[mp.field] ?? '';
    assert.ok(cur.includes(mp.before), `Hanzii meta patch mismatch ${mp.id}.${mp.field}: ${mp.before}`);
    target[mp.field] = cur.replace(mp.before, mp.fix);
  }
  for (const lp of HANZII_LINE_PATCHES) {
    const target = builtVipById.get(lp.id);
    assert.ok(target && typeof target.c[lp.lineIndex] === 'string', `Hanzii line patch target missing: ${lp.id}[${lp.lineIndex}]`);
    assert.ok(target.c[lp.lineIndex].includes(lp.before), `Hanzii line patch mismatch ${lp.id}[${lp.lineIndex}]: ${lp.before}`);
    target.c[lp.lineIndex] = target.c[lp.lineIndex].replace(lp.before, lp.fix);
  }
  assert.equal(hanziiPremiumGrammar.length, 1530, `Expected 1530 Hanzii VIP grammar entries, got ${hanziiPremiumGrammar.length}`);
  const qianzi = builtVipById.get('3e44c17ca0544def9378e4e78bca3824');
  assert.ok(qianzi && qianzi.l === 'Li hợp' && !qianzi.c[0].startsWith('c1.'), 'Hanzii 签字 regression failed');
  const hanziiGrammarJson = JSON.stringify(hanziiPremiumGrammar);
  await mkdir(join(OUT_DIR, 'hanzii-premium'), { recursive: true });

  // Deduplicate repeated Coursera/YouTube source objects into a shared sourcePool (~68% smaller hankan.json)
  const sourcePool: Array<CourseraSourceRef | YouTubeSourceRef> = [];
  const sourcePoolKeyToIdx = new Map<string, number>();
  const internSource = (src: CourseraSourceRef | YouTubeSourceRef): number => {
    const key = JSON.stringify(src);
    let idx = sourcePoolKeyToIdx.get(key);
    if (idx === undefined) {
      idx = sourcePool.length;
      sourcePool.push(src);
      sourcePoolKeyToIdx.set(key, idx);
    }
    return idx;
  };
  const compactHankanDataset = {
    ...hankanDataset,
    sourcePool,
    hsk: hankanDataset.hsk.map(({ sources, ...rest }) => ({
      ...rest,
      srcIds: sources.map(internSource),
    })),
    jlpt: hankanDataset.jlpt.map(({ sources, ...rest }) => ({
      ...rest,
      srcIds: sources.map(internSource),
    })),
  };

  const hankanJson = JSON.stringify(compactHankanDataset);
  const curriculumJson = JSON.stringify(curriculumDataset);
  const grammarJson = JSON.stringify(grammarList);
  const hskGrammarJson = JSON.stringify(hskGrammarList);
  const buildMinnaCourse = (lvl: MinnaJlptLevel) => {
    const list = ytLessons.filter((l) => l.jlptLevel === lvl).sort((a, b) => a.minnaLesson - b.minnaLesson);
    return {
      version: 1,
      generatedAt: hankanDataset.generatedAt,
      totalLessons: list.length,
      totalVocab: list.reduce((a, l) => a + l.vocab.length, 0),
      totalGrammar: list.reduce((a, l) => a + l.grammar.length, 0),
      lessons: list.map((l) => ({
        minnaLesson: l.minnaLesson,
        studyOrder: l.studyOrder,
        sources: {
          vocab: { videoTitle: l.sources.vocab.videoTitle, videoUrl: l.sources.vocab.videoUrl },
          grammar: { videoTitle: l.sources.grammar.videoTitle, videoUrl: l.sources.grammar.videoUrl },
        },
        vocab: l.vocab.map((v) => ({
          ...v,
          jlptId: `ja:${cleanSlideHeadword(v.w)}`,
        })),
        grammar: l.grammar,
      })),
    };
  };
  const n5CourseJson = JSON.stringify(buildMinnaCourse('N5'));
  const n4CourseJson = JSON.stringify(buildMinnaCourse('N4'));

  const curriculumBootJson = JSON.stringify({
    ...curriculumDataset,
    stages: curriculumDataset.stages.map((s) => ({
      ...s,
      lessons: s.lessons.map((l) => ({
        id: l.id,
        stage: l.stage,
        hskLevel: l.hskLevel,
        title: l.title,
        subtitle: '',
        source: {
          courseSlug: l.source.courseSlug,
          courseName: l.source.courseName,
          moduleIndex: l.source.moduleIndex,
          moduleTitle: l.source.moduleTitle,
          lessonIndex: l.source.lessonIndex,
          lessonTitle: l.source.lessonTitle,
          itemUrl: '',
        },
        leadChars: [],
        vocabItems: [],
        grammarItems: [],
        vocabCount: l.vocabItems.length,
        grammarCount: l.grammarItems.length,
        hanzi: [],
      })),
    })),
  });

  await Promise.all([
    writeFile(join(OUT_DIR, 'hankan.json'), hankanJson),
    writeFile(join(OUT_DIR, 'curriculum.json'), curriculumJson),
    writeFile(join(OUT_DIR, 'curriculum-boot.json'), curriculumBootJson),
    writeFile(join(OUT_DIR, 'grammar.json'), grammarJson),
    writeFile(join(OUT_DIR, 'hsk-grammar.json'), hskGrammarJson),
    writeFile(join(OUT_DIR, 'n5-course.json'), n5CourseJson),
    writeFile(join(OUT_DIR, 'n4-course.json'), n4CourseJson),
    writeFile(join(OUT_DIR, 'hanzii-premium/grammar.json'), hanziiGrammarJson),
  ]);

  console.log('=== HANKAN REBUILD DATASET BUILT ===');
  console.log('stats:', hankanDataset.stats);
  console.log(`hankan.json: ${(Buffer.byteLength(hankanJson) / 1024 / 1024).toFixed(2)} MB`);
  console.log(
    `curriculum.json: ${curriculumDataset.totalLessons} lessons, ${curriculumDataset.totalVocabItems} vocabItems (${curriculumDataset.totalMappedVocab} mapped, ${curriculumDataset.totalUnmappedVocab} unmapped), ${curriculumDataset.totalGrammarItems} grammarItems (${curriculumDataset.totalMappedGrammar} mapped, ${curriculumDataset.totalUnmappedGrammar} unmapped) — ${(Buffer.byteLength(curriculumJson) / 1024 / 1024).toFixed(2)} MB`,
  );
  console.log(
    `grammar.json: ${grammarList.length} N5-N3 entries (N3: ${grammarList.filter((g) => g.l === 'N3').length}, n3Anchors: ${n3Anchors.length}) — ${(Buffer.byteLength(grammarJson) / 1024).toFixed(0)} KB`,
  );
  console.log(`hsk-grammar.json: ${hskGrammarList.length} HSK 1-6 entries — ${(Buffer.byteLength(hskGrammarJson) / 1024).toFixed(0)} KB`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
