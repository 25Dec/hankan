export type HskLevel = 'HSK 1' | 'HSK 2' | 'HSK 3' | 'HSK 4' | 'HSK 5' | 'HSK 6';
export type MinnaJlptLevel = 'N5' | 'N4';
export type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2';
export type JlptGrammarLevel = 'N5' | 'N4' | 'N3' | 'N2';
export type KanjiJlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
export type MappingStatus = 'mapped' | 'unmapped';
export type UnmappedReason = 'outside_n5_n4_scope' | 'no_n5_n4_equivalent';
export type MappingKind = 'cognate' | 'false_friend' | 'semantic' | 'custom';
export type MappingReason =
  | 'hanzi_exact'
  | 'hanzi_norm'
  | 'm_ja'
  | 'vi_gloss'
  | 'semantic_llm'
  | 'user';

export interface CourseraSourceRef {
  courseSlug:
    | 'hsk-1'
    | 'hsk-2'
    | 'hsk-3'
    | 'hsk-3-part2'
    | 'hsk-4'
    | 'chinese-for-hsk5'
    | 'chinese-for-hsk-6';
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

export interface YouTubeSourceRef {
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

export interface HskWord {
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

export interface JlptWord {
  id: string;
  w: string;
  r: string;
  hv: string;
  m: string;
  mEn?: string;
  level: JlptLevel;
  sources: YouTubeSourceRef[];
}

export interface VocabMapping {
  id: string;
  hskId: string;
  jlptId: string;
  kind: MappingKind;
  reason: MappingReason;
  score: number;
  note?: string;
}

export interface GrammarEntry {
  id: string;
  l: JlptGrammarLevel;
  t: string;
  syn: string;
  ex: string;
  note?: string;
  sources: YouTubeSourceRef[];
}

export interface SlideGrammarExample {
  zh: string;
  p: string;
  en?: string;
  vi?: string;
}

export interface SlideDialogueLine {
  speaker: string;
  zh: string;
  p: string;
  en?: string;
  vi?: string;
}

export interface SlideDialogue {
  title: string;
  timeLabel?: string;
  lines: SlideDialogueLine[];
}

export interface N5CourseVocabItem {
  n?: number;
  w: string;
  r: string;
  m: string;
  jlptId: string;
  ex?: string;
  exVi?: string;
  note?: string;
}

export interface N5CourseGrammarItem {
  n?: number;
  t: string;
  syn: string;
  ex?: string;
  note?: string;
}

export interface N5CourseLesson {
  minnaLesson: number;
  studyOrder: Array<'vocab' | 'grammar'>;
  sources: {
    vocab: { videoTitle: string; videoUrl: string };
    grammar: { videoTitle: string; videoUrl: string };
  };
  vocab: N5CourseVocabItem[];
  grammar: N5CourseGrammarItem[];
}

export interface N5CourseDataset {
  version: 1;
  generatedAt: string;
  totalLessons: number;
  totalVocab: number;
  totalGrammar: number;
  lessons: N5CourseLesson[];
}

export interface HskGrammarEntry {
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

export interface GrammarMapping {
  id: string;
  hskGrammarId: string;
  jlptGrammarId: string;
  kind: 'equivalent' | 'partial' | 'contrast';
  score: number;
  note?: string;
}

export interface N3VocabCourseItem {
  n: number;
  w: string;
  r: string;
  pos: string;
  m: string;
  mEn: string;
  hskId?: string;
}

export interface N3DialogueLine {
  speaker: string;
  ja: string;
  vi: string;
}

export interface N3ExampleSentence {
  ja: string;
  en: string;
  vi: string;
}

export interface N3VocabCourseGrammarItem {
  n: number;
  t: string;
  mEn: string;
  m: string;
  examples?: N3ExampleSentence[];
}

export interface N3VocabCourseLesson {
  lesson: number;
  titleJa: string;
  titleEn: string;
  vocab: N3VocabCourseItem[];
  dialogue?: N3DialogueLine[];
  grammar: N3VocabCourseGrammarItem[];
}

export interface N3VocabCourseDataset {
  generatedAt: string;
  source: {
    courseTitle: string;
    provider: string;
    courseUrl: string;
    rawFiles: string[];
  };
  totalLessons: number;
  totalVocab: number;
  totalGrammar: number;
  totalDialogueLines?: number;
  totalExamples?: number;
  hskLinkedVocab: number;
  lessons: N3VocabCourseLesson[];
}

export interface HankanDataset {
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

export interface KanjiEntry {
  k: string;
  l: KanjiJlptLevel;
  hv: string;
  kun: string;
  on: string;
  st: number;
  d: string;
  ex: Array<{ w: string; p: string; m: string; h?: string }>;
}

export interface KanjiAtlasComp {
  k: string;
  hv?: string;
  raw?: string;
}

export interface KanjiAtlasBuildEdge {
  k: string;
  sharedOn?: string[];
}

export interface KanjiAtlasEntry {
  k: string;
  simp?: string;
  trad?: string;
  hv: string;
  l: KanjiJlptLevel;
  st: number;
  freq?: number;
  on: string;
  kun: string;
  p?: string;
  hskL?: HskLevel;
  m: string;
  d: string;
  comps: KanjiAtlasComp[];
  builds: KanjiAtlasBuildEdge[];
  variants?: string[];
}

export interface KanjiAtlasDataset {
  version: number;
  generatedAt: string;
  totalKanji: number;
  rootRadicals: string[];
  simpToKanji: Record<string, string>;
  entries: KanjiAtlasEntry[];
}

export interface JpExtraWord {
  w: string;
  r: string;
  hv?: string;
  m: string;
  l?: string;
  opp?: string[];
}

export interface JpExtrasDataset {
  opposite: JpExtraWord[];
  vi: JpExtraWord[];
  vt: JpExtraWord[];
  prt: JpExtraWord[];
}

export interface SpecializedTopicMeta {
  code: string;
  name: string;
  count: number;
}

export interface SpecializedIndex {
  totalWords: number;
  groups: Array<{ code: string; name: string; items: SpecializedTopicMeta[] }>;
  standalone: SpecializedTopicMeta[];
}

export interface SpecializedWord {
  w: string;
  r: string;
  m: string;
}

export interface HanziiPremiumTopicMeta {
  slug: string;
  name: string;
  count: number;
}

export interface HanziiPremiumIndex {
  totalWords: number;
  topics: HanziiPremiumTopicMeta[];
}

export interface HanziiPremiumWord {
  w: string;
  trad?: string;
  p: string;
  hv: string;
  m: string;
  mJa?: string;
}

export type CurriculumStageId = 1 | 2 | 3 | 4 | 5 | 6;

export interface CurriculumHanziCard {
  simp: string;
  trad: string;
  jp: string;
  hv: string;
  on?: string;
  kun?: string;
  meaning?: string;
}

export interface CurriculumVocabItem {
  hskId: string;
  mappingIds: string[];
  mappingStatus: MappingStatus;
  lessonP?: string;
  lessonM?: string;
  lessonMEn?: string;
}

export interface CurriculumGrammarItem {
  hskGrammarId: string;
  grammarMappingIds: string[];
  mappingStatus: MappingStatus;
}

export interface CurriculumLesson {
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
  vocabCount?: number;
  grammarCount?: number;
  hanzi: CurriculumHanziCard[];
  slideDialogues?: SlideDialogue[];
}

export interface CurriculumStage {
  id: CurriculumStageId;
  title: string;
  subtitle: string;
  hskLevel: HskLevel;
  courseSlugs: string[];
  lessons: CurriculumLesson[];
}

export interface JlptPathAnchor {
  minnaLesson: number;
  jlptLevel: MinnaJlptLevel;
  afterHskLessonId: string;
  sharedVocab: number;
  sharedGrammar: number;
  samplePairs: string[];
}

export interface N3VocabPathAnchor {
  id: string;
  lesson: number;
  jlptLevel?: 'N3' | 'N2';
  titleJa: string;
  titleEn: string;
  afterHskLessonId: string;
  vocabCount: number;
  mappedHskCount: number;
}

export interface N3PathAnchor {
  id: string;
  ch: number;
  lesson: string;
  title: string;
  afterHskLessonId: string;
  grammarIds: string[];
  sharedGrammar: number;
  sourceLabel: string;
}

export interface CurriculumDataset {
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
  jlptAnchors?: JlptPathAnchor[];
  n3VocabAnchors?: N3VocabPathAnchor[];
  n3Anchors?: N3PathAnchor[];
}
