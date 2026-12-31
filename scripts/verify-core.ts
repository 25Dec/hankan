import assert from 'node:assert/strict';
import { Rating, State } from 'ts-fsrs';
import { kanaToRomaji, stripDiacritics } from '../src/lib/text.ts';
import { buildSearchIndex, matchesTokens, mergeMappings, normalizeQueryTokens, scoreSearchMatch } from '../src/lib/search.ts';
import {
  extractChineseGrammarKeywords,
  tokenizeChineseSentence,
  tokenizeJapaneseSentence,
} from '../src/lib/sentence-highlight.ts';
import { alignChineseWithPinyin } from '../src/lib/pinyin-align.ts';
import { applyGrade, buildAnkiTsv, createSrsRecord, formatInterval, isDue, unmappedSrsId } from '../src/lib/srs.ts';
import { isHanziChar, kanjiStrokeOrderUrl, strokeOrderUrl } from '../src/lib/stroke-order.ts';
import {
  countLessonsCompletedToday,
  formatHanziDiff,
  generateLessonQuiz,
  groupStageByModules,
  isHskStructureLine,
  previewHskGrammarLines,
  splitLessonTitle,
  splitUsageClauses,
} from '../src/lib/curriculum.ts';
import {
  buildFullLinearPath,
  makeJlptNodeId,
  pickNextPathNode,
} from '../src/lib/linear-path.ts';
import type {
  CourseraSourceRef,
  CurriculumDataset,
  CurriculumLesson,
  HskWord,
  JlptWord,
  VocabMapping,
  YouTubeSourceRef,
} from '../src/types/vocab.ts';
import type { LessonProgressRecord } from '../src/lib/db.ts';

// 1. Text & Romaji search normalization
assert.equal(stripDiacritics('Điện thoại diànhuà'), 'dien thoai dianhua');
assert.equal(stripDiacritics('べんきょう'), 'べんきょう');
assert.equal(stripDiacritics('がっこう・パソコン'), 'がっこう・パソコン');
assert.equal(kanaToRomaji('でんわ'), 'denwa');
assert.equal(kanaToRomaji('べんきょう'), 'benkyou');
assert.equal(kanaToRomaji('きっぷ'), 'kippu');
assert.equal(kanaToRomaji('ノート'), 'nooto');
assert.equal(kanaToRomaji('ちゃわん'), 'chawan');

// 2. Stroke-order character check & URL + Hanzi variant diff
assert.equal(isHanziChar('图'), true);
assert.equal(isHanziChar('a'), false);
assert.equal(strokeOrderUrl('谢'), 'https://www.strokeorder.com/chinese/%E8%B0%A2');
assert.equal(kanjiStrokeOrderUrl('私'), 'https://jisho.org/search/%E7%A7%81%20%23kanji');
assert.equal(formatHanziDiff('么', '麼', '麼'), 'Phồn/Nhật 麼');
assert.equal(formatHanziDiff('国', '國', '国'), 'Phồn 國');
assert.equal(formatHanziDiff('人', '人', '人'), '');
assert.deepEqual(splitLessonTitle('Lesson 2 你是哪国人 Nǐ shì nǎ guó rén? Where are you from?'), {
  main: '你是哪国人',
  sub: 'Nǐ shì nǎ guó rén? Where are you from?',
});
assert.deepEqual(splitLessonTitle('Lesson 3 你多大了Nǐ duō dà le？ How old are you?'), {
  main: '你多大了',
  sub: 'Nǐ duō dà le？ How old are you?',
});
assert.deepEqual(splitLessonTitle('第1课 你想看什么节目?(Lesson 1 What programs do you want to watch? )'), {
  main: '你想看什么节目?',
  sub: 'What programs do you want to watch?',
});
assert.deepEqual(splitLessonTitle('第1课 家庭生活'), { main: '家庭生活', sub: '' });

// 3. Mapping merge (auto + custom override - hidden)
const base: VocabMapping[] = [
  { id: 'm:1', hskId: 'zh:a', jlptId: 'ja:a', kind: 'cognate', reason: 'hanzi_exact', score: 0.9 },
  { id: 'm:2', hskId: 'zh:b', jlptId: 'ja:b', kind: 'semantic', reason: 'vi_gloss', score: 0.7 },
];
const custom: VocabMapping[] = [
  { id: 'm:1', hskId: 'zh:a', jlptId: 'ja:a', kind: 'false_friend', reason: 'user', score: 1 },
  { id: 'm:3', hskId: 'zh:c', jlptId: 'ja:c', kind: 'custom', reason: 'user', score: 1 },
];
const merged = mergeMappings(base, custom, new Set(['m:2']));
assert.equal(merged.length, 2);
assert.equal(merged.find((m) => m.id === 'm:1')?.kind, 'false_friend');
assert.equal(merged.find((m) => m.id === 'm:2'), undefined);

// 4. FSRS scheduling + Anki TSV export (mapped + unmapped HSK-only cards)
const now = new Date('2026-12-23T00:00:00Z');
const rec = createSrsRecord(custom[0], now);
assert.equal(rec.card.state, State.New);
assert.equal(isDue(rec, now), true);

const afterGood = applyGrade(rec, Rating.Good, now);
assert.ok(afterGood.card.due.getTime() > now.getTime(), 'Good rating must schedule card into the future');
assert.equal(afterGood.card.reps, 1);

const unmappedRec = createSrsRecord({ id: unmappedSrsId('zh:b'), hskId: 'zh:b', jlptId: '' }, now);
assert.equal(unmappedRec.mappingId, 'u:zh:b');
assert.equal(unmappedRec.jlptId, '');

const courseraSrc: CourseraSourceRef = {
  courseSlug: 'hsk-1',
  courseName: 'Chinese for HSK 1',
  hskLevel: 'HSK 1',
  moduleIndex: 1,
  moduleTitle: 'Module 1',
  lessonIndex: 1,
  lessonTitle: 'Lesson 1',
  itemId: 'item1',
  itemUrl: 'https://www.coursera.org/learn/hsk-1/lecture/item1/lesson-1',
  extractionMethod: 'reading',
};

const ytSrc: YouTubeSourceRef = {
  playlistId: 'PLbBhikLbVlB3B1O2UU8Fn_cBIbBddxSa5',
  playlistTitle: 'Minna Vocab',
  jlptLevel: 'N5',
  kind: 'vocab',
  videoIndex: 1,
  videoId: 'vid1',
  videoTitle: 'Minna Bai 1',
  videoUrl: 'https://www.youtube.com/watch?v=vid1',
  minnaLesson: 1,
  extractionMethod: 'captions+normalized',
};

const hskMap = new Map<string, HskWord>([
  [
    'zh:a',
    {
      id: 'zh:a',
      w: '勉强',
      p: 'miǎnqiǎng',
      hv: 'miễn cưỡng',
      m: 'miễn cưỡng',
      level: 'HSK 5',
      mappingStatus: 'mapped',
      sources: [courseraSrc],
    },
  ],
  [
    'zh:b',
    {
      id: 'zh:b',
      w: '图书馆',
      p: 'túshūguǎn',
      hv: 'đồ thư quán',
      m: 'thư viện',
      level: 'HSK 2',
      mappingStatus: 'unmapped',
      unmappedReason: 'outside_n5_n4_scope',
      sources: [courseraSrc],
    },
  ],
  [
    'zh:c',
    {
      id: 'zh:c',
      w: '学习',
      p: 'xuéxí',
      hv: 'học tập',
      m: 'học tập',
      level: 'HSK 1',
      mappingStatus: 'unmapped',
      unmappedReason: 'no_n5_n4_equivalent',
      sources: [courseraSrc],
    },
  ],
]);
const jlptMap = new Map<string, JlptWord>([
  [
    'ja:a',
    {
      id: 'ja:a',
      w: '勉強',
      r: 'べんきょう',
      hv: 'miễn cường',
      m: 'học tập',
      level: 'N5',
      sources: [ytSrc],
    },
  ],
]);

const tsv = buildAnkiTsv([afterGood, unmappedRec], hskMap, jlptMap, new Map(merged.map((m) => [m.id, m])));
const lines = tsv.split('\n');
assert.equal(lines.length, 5);
assert.ok(lines[3].includes('勉强\t\tmiǎnqiǎng\tmiễn cưỡng\tmiễn cưỡng\t勉強\tべんきょう'));
assert.ok(lines[3].endsWith('HSK_5 N5 false_friend'));
assert.ok(lines[4].includes('图书馆\t\ttúshūguǎn\tđồ thư quán\tthư viện\t\t\t\t\tunmapped'));
assert.ok(lines[4].endsWith('HSK_2 unmapped unmapped'));

// 5. Curriculum v2 progress & quiz generation (mapped + unmapped + empty-vocab)
const testLesson1: CurriculumLesson = {
  id: 'hsk1-m01-l01',
  stage: 1,
  hskLevel: 'HSK 1',
  title: 'Test Lesson 1',
  subtitle: '2 từ (1 map, 1 unmapped)',
  source: courseraSrc,
  leadChars: ['勉', '图'],
  vocabItems: [
    { hskId: 'zh:a', mappingIds: ['m:1'], mappingStatus: 'mapped' },
    { hskId: 'zh:b', mappingIds: [], mappingStatus: 'unmapped' },
  ],
  grammarItems: [{ hskGrammarId: 'hg:1', grammarMappingIds: ['gm:1'], mappingStatus: 'mapped' }],
  hanzi: [{ simp: '勉', trad: '勉', jp: '勉', hv: 'miễn' }],
};
const testLesson2: CurriculumLesson = {
  ...testLesson1,
  id: 'hsk5-m01-l01',
  stage: 5,
  hskLevel: 'HSK 5',
  vocabItems: [{ hskId: 'zh:c', mappingIds: [], mappingStatus: 'unmapped' }],
  grammarItems: [],
};
const testLessonEmptyVocab: CurriculumLesson = {
  ...testLesson1,
  id: 'hsk3-m01-l01',
  stage: 3,
  hskLevel: 'HSK 3',
  vocabItems: [],
};

const progMap = new Map<string, LessonProgressRecord>([
  ['hsk1-m01-l01', { lessonId: 'hsk1-m01-l01', completedAt: now.getTime(), quizScore: 2, quizTotal: 2 }],
]);
assert.equal(countLessonsCompletedToday([...progMap.values()], now.getTime()), 1);

const quiz = generateLessonQuiz(
  testLesson1,
  hskMap,
  jlptMap,
  new Map(merged.map((m) => [m.id, m])),
);
assert.equal(quiz.length, 2);
const ffQ = quiz.find((q) => q.kind === 'false_friend');
assert.ok(ffQ, 'Mapped false_friend item must produce false_friend quiz question');
assert.ok(ffQ.options.some((o) => o.id === 'm:1' && o.label === 'học tập'));
assert.ok(ffQ.options.some((o) => o.id === 'm:1:trap' && o.label === 'miễn cưỡng'));

const unmappedQuiz = generateLessonQuiz(testLesson2, hskMap, jlptMap, new Map());
assert.equal(unmappedQuiz.length, 1);
assert.ok(
  unmappedQuiz[0].kind === 'hsk_meaning' || unmappedQuiz[0].kind === 'pinyin_to_hanzi',
  'Unmapped HSK item must produce HSK quiz question',
);

const emptyQuiz = generateLessonQuiz(testLessonEmptyVocab, hskMap, jlptMap, new Map());
assert.equal(emptyQuiz.length, 0);

// 6. HSK grammar preview & structure line detection
assert.deepEqual(
  previewHskGrammarLines(['Giải thích', 'Cấu trúc: A + 还是 + B', 'Ví dụ:', '你喝茶还是咖啡？'], 3),
  ['Giải thích', 'Cấu trúc: A + 还是 + B'],
);
assert.equal(isHskStructureLine('Cấu trúc: A + 还是 + B'), true);
assert.equal(isHskStructureLine('Cấu trúc:'), false);
assert.equal(isHskStructureLine('Cấu trúc dùng để biểu thị hành động đang diễn ra.'), false);

// 7. HSK module grouping merges duplicate whitespace titles and labels multi-part courses
const hsk3MultiStage = {
  id: 3 as const,
  title: 'HSK 3',
  subtitle: 'HSK 3',
  hskLevel: 'HSK 3' as const,
  courseSlugs: ['hsk-3', 'hsk-3-part2'],
  lessons: [
    {
      ...testLesson1,
      id: 'h3-a',
      source: { ...courseraSrc, courseSlug: 'hsk-3' as const, moduleIndex: 3, moduleTitle: 'Week 3  Arrangements' },
    },
    {
      ...testLesson1,
      id: 'h3-b',
      source: { ...courseraSrc, courseSlug: 'hsk-3' as const, moduleIndex: 3, moduleTitle: 'Week 3 Arrangements ' },
    },
    {
      ...testLesson2,
      id: 'h3-c',
      source: { ...courseraSrc, courseSlug: 'hsk-3-part2' as const, moduleIndex: 1, moduleTitle: 'Week 1 Strategies' },
    },
  ],
};
const groupedHsk3 = groupStageByModules(hsk3MultiStage);
assert.equal(groupedHsk3.length, 2);
assert.equal(groupedHsk3[0].partLabel, 'Phần 1');
assert.equal(groupedHsk3[0].title, 'Week 3 Arrangements');
assert.equal(groupedHsk3[0].lessons.length, 2);
assert.equal(groupedHsk3[0].vocabCount, 4);
assert.equal(groupedHsk3[1].partLabel, 'Phần 2');
assert.equal(groupedHsk3[1].lessons.length, 1);

// 8. Linear HSK <-> JLPT Path builder & next-node traversal
assert.equal(makeJlptNodeId('N5', 1, 'vocab'), 'jlpt:n5:1:vocab');

const pathTestDataset: CurriculumDataset = {
  version: 2,
  generatedAt: '2026-12-27T00:00:00Z',
  totalLessons: 3,
  totalVocabItems: 3,
  totalMappedVocab: 1,
  totalUnmappedVocab: 2,
  totalGrammarItems: 1,
  totalMappedGrammar: 1,
  totalUnmappedGrammar: 0,
  stages: [
    {
      id: 1,
      title: 'HSK 1',
      subtitle: 'HSK 1',
      hskLevel: 'HSK 1',
      courseSlugs: ['hsk-1'],
      lessons: [
        testLesson1,
        {
          ...testLesson2,
          id: 'hsk1-m01-l02',
          stage: 1,
          hskLevel: 'HSK 1',
          source: { ...courseraSrc, moduleIndex: 1, lessonIndex: 2, lessonTitle: 'Lesson 2' },
        },
      ],
    },
    {
      id: 5,
      title: 'HSK 5',
      subtitle: 'HSK 5',
      hskLevel: 'HSK 5',
      courseSlugs: ['chinese-for-hsk5'],
      lessons: [
        {
          ...testLesson2,
          id: 'hsk5-m14-p01',
          stage: 5,
          hskLevel: 'HSK 5',
          source: { ...courseraSrc, courseSlug: 'chinese-for-hsk5', hskLevel: 'HSK 5', moduleIndex: 14 },
        },
      ],
    },
  ],
  jlptAnchors: [
    {
      minnaLesson: 1,
      jlptLevel: 'N5',
      afterHskLessonId: 'hsk1-m01-l01',
      sharedVocab: 3,
      sharedGrammar: 2,
      samplePairs: ['我↔私'],
    },
  ],
  n3Anchors: [
    {
      id: 'jlpt:n3:dm-1-1',
      ch: 1,
      lesson: '1.1',
      title: 'Điều kiện tăng tiến',
      afterHskLessonId: 'hsk1-m01-l02',
      grammarIds: ['jg:n3-dm-1-1-1'],
      sharedGrammar: 1,
      sourceLabel: 'Dũng Mori · Ch.1 Bài 1.1',
    },
  ],
};

const builtPath = buildFullLinearPath(pathTestDataset);
assert.deepEqual(
  builtPath.allCoreNodes.map((n) => n.id),
  ['hsk1-m01-l01', 'jlpt:n5:1:vocab', 'jlpt:n5:1:grammar', 'hsk1-m01-l02', 'jlpt:n3:dm-1-1'],
);
assert.equal(builtPath.allCoreNodes[4].kind, 'jlpt_n3_grammar');
assert.equal(builtPath.bundles[1].appendixLessons.length, 1);
assert.equal(builtPath.bundles[1].units.length, 0);
const pMap1 = new Map<string, LessonProgressRecord>([
  ['hsk1-m01-l01', { lessonId: 'hsk1-m01-l01', completedAt: now.getTime() }],
]);
assert.equal(pickNextPathNode(builtPath.allCoreNodes, pMap1)?.id, 'jlpt:n5:1:vocab');
pMap1.set('jlpt:n5:1:vocab', { lessonId: 'jlpt:n5:1:vocab', completedAt: now.getTime() });
assert.equal(pickNextPathNode(builtPath.allCoreNodes, pMap1)?.id, 'jlpt:n5:1:grammar');
pMap1.set('jlpt:n5:1:grammar', { lessonId: 'jlpt:n5:1:grammar', completedAt: now.getTime() });
assert.equal(pickNextPathNode(builtPath.allCoreNodes, pMap1)?.id, 'hsk1-m01-l02');
pMap1.set('hsk1-m01-l02', { lessonId: 'hsk1-m01-l02', completedAt: now.getTime() });
assert.equal(pickNextPathNode(builtPath.allCoreNodes, pMap1)?.id, 'jlpt:n3:dm-1-1');

// 9. English search indexing (JLPT mEn) & whole-word ranking
const enIdx = buildSearchIndex({
  version: 3,
  generatedAt: '2026-12-29T00:00:00Z',
  stats: {
    hskCount: 0,
    jlptCount: 2,
    mappingCount: 0,
    mappedHskCount: 0,
    unmappedHskCount: 0,
    mappedJlptCount: 0,
    byKind: { cognate: 0, false_friend: 0, semantic: 0 },
    hskGrammarCount: 0,
    jlptGrammarCount: 0,
    grammarMappingCount: 0,
    mappedHskGrammarCount: 0,
    unmappedHskGrammarCount: 0,
  },
  hsk: [],
  jlpt: [
    {
      id: 'ja:本',
      w: '本',
      r: 'ほん',
      hv: 'bản',
      m: 'sách',
      mEn: 'book',
      level: 'N5',
      sources: [ytSrc],
    },
    {
      id: 'ja:教科書',
      w: '教科書',
      r: 'きょうかしょ',
      hv: 'giáo khoa thư',
      m: 'sách giáo khoa',
      mEn: 'textbook',
      level: 'N3',
      sources: [ytSrc],
    },
  ],
  mappings: [],
  grammarMappings: [],
});
const bookToks = normalizeQueryTokens('book');
const bookHay = enIdx.jlptSearch.get('ja:本') ?? '';
const textbookHay = enIdx.jlptSearch.get('ja:教科書') ?? '';
assert.equal(matchesTokens(bookHay, bookToks), true);
assert.equal(matchesTokens(textbookHay, bookToks), true);
assert.ok(
  scoreSearchMatch(bookHay, bookToks) > scoreSearchMatch(textbookHay, bookToks),
  'Whole-word English match "book" must rank above substring "textbook"',
);

// 10. Sentence component highlighting (JLPT script runs & HSK keyword/particle roles)
assert.deepEqual(tokenizeJapaneseSentence('彼女はマリです。'), [
  { text: '彼女', kind: 'ja_kanji' },
  { text: 'は', kind: 'ja_hiragana' },
  { text: 'マリ', kind: 'ja_katakana' },
  { text: 'です', kind: 'ja_hiragana' },
  { text: '。', kind: 'plain' },
]);
assert.deepEqual(tokenizeJapaneseSentence('コーヒーを飲みます。'), [
  { text: 'コーヒー', kind: 'ja_katakana' },
  { text: 'を', kind: 'ja_hiragana' },
  { text: '飲', kind: 'ja_kanji' },
  { text: 'みます', kind: 'ja_hiragana' },
  { text: '。', kind: 'plain' },
]);
assert.deepEqual(extractChineseGrammarKeywords('虽然……但是……', '主语 + 虽然 + A，但是 + B'), ['虽然', '但是']);
assert.deepEqual(tokenizeChineseSentence('我喝茶还是喝咖啡？', ['还是']), [
  { text: '我喝茶', kind: 'plain' },
  { text: '还是', kind: 'zh_keyword' },
  { text: '喝咖啡？', kind: 'plain' },
]);
assert.deepEqual(tokenizeChineseSentence('我的书在桌子上。'), [
  { text: '我', kind: 'plain' },
  { text: '的', kind: 'zh_particle' },
  { text: '书', kind: 'plain' },
  { text: '在', kind: 'zh_particle' },
  { text: '桌子上。', kind: 'plain' },
]);

// 11. Interlinear Pinyin-to-Hanzi word alignment
assert.deepEqual(
  alignChineseWithPinyin('她是我妈妈。她今年四十六岁。', 'Tā shì wǒ māma. Tā jīnnián sìshíliù suì.')?.map(
    (c) => `${c.zh}/${c.p}`,
  ),
  ['她/Tā', '是/shì', '我/wǒ', '妈妈。/māma.', '她/Tā', '今年/jīnnián', '四十六/sìshíliù', '岁。/suì.'],
);
assert.deepEqual(
  alignChineseWithPinyin('十二点。', "Shí'èr diǎn.")?.map((c) => `${c.zh}/${c.p}`),
  ["十二/Shí'èr", '点。/diǎn.'],
);
assert.deepEqual(
  alignChineseWithPinyin('有点儿冷。', 'Yǒu diǎnr lěng.')?.map((c) => `${c.zh}/${c.p}`),
  ['有/Yǒu', '点儿/diǎnr', '冷。/lěng.'],
);
assert.equal(alignChineseWithPinyin('我的是 62767175。', 'Wǒ de shì liù èr qī liù qī yāo qī wǔ.'), null);

// 12. Grammar usage clause splitting (preserve semicolons inside parens/quotes)
assert.deepEqual(
  splitUsageClauses(
    'Đại từ nghi vấn「谁」đặt sau động từ「是」để hỏi "... là ai?"; lược bỏ「的」trước danh từ chỉ người thân gần gũi (我妈妈, 我妹妹).',
  ),
  [
    'Đại từ nghi vấn「谁」đặt sau động từ「是」để hỏi "... là ai?"',
    'Lược bỏ「的」trước danh từ chỉ người thân gần gũi (我妈妈, 我妹妹).',
  ],
);
assert.deepEqual(splitUsageClauses('Ví dụ (a; b) giữ nguyên.'), ['Ví dụ (a; b) giữ nguyên.']);

// 13. SRS Invalid Date resilience
const corruptDueRec = createSrsRecord({ id: 'm:corrupt', hskId: 'hsk:1', jlptId: 'ja:1' });
corruptDueRec.card.due = new Date('invalid-date');
assert.equal(isDue(corruptDueRec, new Date()), true);
assert.equal(formatInterval(new Date('invalid-date'), new Date()), '1 phút');

console.log('All core frontend self-checks PASSED.');
