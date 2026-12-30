import assert from 'node:assert/strict';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { hydrateHankanDataset } from '../src/lib/search.ts';

const OUT_DIR = resolve('public/data');
const DEFAULT_SAMPLE_OUT =
  'C:\\Users\\thien\\.gemini\\antigravity\\scratch\\teamwork_tmp\\b2c28b57-44e1-4dd2-9451-22f18d6583d4\\mapping-sample.json';

const REQUIRED_COURSERA_SLUGS = [
  'hsk-1',
  'hsk-2',
  'hsk-3',
  'hsk-3-part2',
  'hsk-4',
  'chinese-for-hsk5',
  'chinese-for-hsk-6',
];

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function deterministicSample<T>(items: T[], count: number, seed: number): T[] {
  const copy = [...items];
  const rng = createRng(seed);
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, 'utf8')) as T;
}

async function main() {
  const outArgIdx = process.argv.indexOf('--out');
  const sampleOutPath =
    outArgIdx >= 0 && process.argv[outArgIdx + 1] ? process.argv[outArgIdx + 1] : DEFAULT_SAMPLE_OUT;

  const [hankanRaw, curriculum, jlptGrammar, hskGrammar] = await Promise.all([
    readJson<any>(join(OUT_DIR, 'hankan.json')),
    readJson<any>(join(OUT_DIR, 'curriculum.json')),
    readJson<any[]>(join(OUT_DIR, 'grammar.json')),
    readJson<any[]>(join(OUT_DIR, 'hsk-grammar.json')),
  ]);
  const hankan = hydrateHankanDataset(hankanRaw) as any;

  // Verify preserved LibraryView static assets remain untouched
  for (const preserved of ['kanji.json', 'jp-extras.json', 'specialized/index.json']) {
    const st = await stat(join(OUT_DIR, preserved));
    assert.ok(st.size > 0, `Preserved asset missing or empty: ${preserved}`);
  }

  // 1. Validate top-level dataset versions
  assert.equal(hankan.version, 3, 'hankan.json must be version 3');
  assert.equal(curriculum.version, 2, 'curriculum.json must be version 2');
  assert.equal(curriculum.stages.length, 6, 'curriculum.json must have 6 HSK stages');

  // 2. Validate Coursera slugs & YouTube N5-N4 scope
  const hskMap = new Map<string, any>(hankan.hsk.map((h: any) => [h.id, h]));
  const jlptMap = new Map<string, any>(hankan.jlpt.map((j: any) => [j.id, j]));
  const vocabMappingMap = new Map<string, any>(hankan.mappings.map((m: any) => [m.id, m]));
  const hskGrammarMap = new Map<string, any>(hskGrammar.map((g: any) => [g.id, g]));
  const jlptGrammarMap = new Map<string, any>(jlptGrammar.map((g: any) => [g.id, g]));
  const grammarMappingMap = new Map<string, any>(hankan.grammarMappings.map((gm: any) => [gm.id, gm]));

  const seenSlugs = new Set<string>();
  for (const h of hankan.hsk) {
    assert.ok(Array.isArray(h.sources) && h.sources.length > 0, `HskWord missing sources: ${h.id}`);
    for (const s of h.sources) seenSlugs.add(s.courseSlug);
  }
  for (const hg of hskGrammar) {
    assert.ok(Array.isArray(hg.sources) && hg.sources.length > 0, `HskGrammar missing sources: ${hg.id}`);
    for (const s of hg.sources) seenSlugs.add(s.courseSlug);
  }
  for (const slug of REQUIRED_COURSERA_SLUGS) {
    assert.ok(seenSlugs.has(slug), `Missing Coursera slug in built datasets: ${slug}`);
  }

  for (const j of hankan.jlpt) {
    assert.ok(j.level === 'N5' || j.level === 'N4' || j.level === 'N3' || j.level === 'N2', `JLPT vocab out of N5-N2 scope: ${j.id} (${j.level})`);
    assert.ok(Array.isArray(j.sources) && j.sources.length > 0, `JlptWord missing sources: ${j.id}`);
  }
  for (const jg of jlptGrammar) {
    assert.ok(jg.l === 'N5' || jg.l === 'N4' || jg.l === 'N3', `JLPT grammar out of N5-N3 scope: ${jg.id} (${jg.l})`);
    assert.ok(Array.isArray(jg.sources) && jg.sources.length > 0, `GrammarEntry missing sources: ${jg.id}`);
  }
  assert.equal(jlptGrammar.filter((g: any) => g.l === 'N5').length, 154, 'Must preserve 154 N5 grammar entries');
  assert.equal(jlptGrammar.filter((g: any) => g.l === 'N4').length, 128, 'Must preserve 128 N4 grammar entries');
  const n3GrammarCount = jlptGrammar.filter((g: any) => g.l === 'N3').length;
  assert.ok(n3GrammarCount >= 170, `Expected >= 170 N3 grammar entries, got ${n3GrammarCount}`);
  const seenJgIds = new Set<string>();
  for (const jg of jlptGrammar) {
    assert.ok(!seenJgIds.has(jg.id), `Duplicate GrammarEntry id: ${jg.id}`);
    seenJgIds.add(jg.id);
    if (jg.note) {
      assert.ok(
        !/s_\d+_\d+\.jpg|idx_\d+|No TOC slide|Bottom banner on slide|Intro slide #/i.test(jg.note),
        `Raw slide metadata leaked into grammar note ${jg.id}: ${jg.note}`,
      );
    }
  }

  // 3. Referential integrity & mappingStatus invariants
  const mappedHskFromMappings = new Set<string>();
  for (const m of hankan.mappings) {
    assert.ok(hskMap.has(m.hskId), `VocabMapping dangling hskId: ${m.hskId}`);
    assert.ok(jlptMap.has(m.jlptId), `VocabMapping dangling jlptId: ${m.jlptId}`);
    if (m.kind === 'false_friend') {
      assert.ok(typeof m.note === 'string' && m.note.trim().length > 0, `false_friend missing note: ${m.id}`);
    }
    mappedHskFromMappings.add(m.hskId);
  }
  for (const h of hankan.hsk) {
    if (mappedHskFromMappings.has(h.id)) {
      assert.equal(h.mappingStatus, 'mapped', `Expected mapped status on ${h.id}`);
    } else {
      assert.equal(h.mappingStatus, 'unmapped', `Expected unmapped status on ${h.id}`);
      assert.ok(
        h.unmappedReason === 'outside_n5_n4_scope' || h.unmappedReason === 'no_n5_n4_equivalent',
        `Missing/invalid unmappedReason on ${h.id}`,
      );
    }
  }

  const mappedHgFromMappings = new Set<string>();
  for (const gm of hankan.grammarMappings) {
    assert.ok(hskGrammarMap.has(gm.hskGrammarId), `GrammarMapping dangling hskGrammarId: ${gm.hskGrammarId}`);
    assert.ok(jlptGrammarMap.has(gm.jlptGrammarId), `GrammarMapping dangling jlptGrammarId: ${gm.jlptGrammarId}`);
    assert.ok(
      gm.kind === 'equivalent' || gm.kind === 'partial' || gm.kind === 'contrast',
      `Invalid grammarMapping kind: ${gm.kind}`,
    );
    mappedHgFromMappings.add(gm.hskGrammarId);
  }
  for (const hg of hskGrammar) {
    if (mappedHgFromMappings.has(hg.id)) {
      assert.equal(hg.mappingStatus, 'mapped', `Expected mapped status on ${hg.id}`);
    } else {
      assert.equal(hg.mappingStatus, 'unmapped', `Expected unmapped status on ${hg.id}`);
      assert.ok(
        hg.unmappedReason === 'outside_n5_n4_scope' || hg.unmappedReason === 'no_n5_n4_equivalent',
        `Missing/invalid unmappedReason on ${hg.id}`,
      );
    }
  }

  // 4. Curriculum v2 referential & B6 structure checks
  const seenLessonIds = new Set<string>();
  let lessonCount = 0;
  let currVocabCount = 0;
  let currMappedV = 0;
  let currGrammarCount = 0;
  let currMappedG = 0;

  for (let si = 0; si < curriculum.stages.length; si++) {
    const st = curriculum.stages[si];
    assert.equal(st.id, si + 1, `Stage id mismatch at index ${si}`);
    assert.equal(st.hskLevel, `HSK ${si + 1}`, `Stage hskLevel mismatch at index ${si}`);
    assert.ok(st.lessons.length > 0, `Stage ${st.id} has no lessons`);

    for (const lesson of st.lessons) {
      lessonCount++;
      assert.ok(!seenLessonIds.has(lesson.id), `Duplicate lesson id: ${lesson.id}`);
      seenLessonIds.add(lesson.id);
      assert.ok(lesson.source && lesson.source.courseSlug, `Lesson missing Coursera source: ${lesson.id}`);
      assert.equal(lesson.mappingIds, undefined, `Lesson must not have legacy mappingIds array: ${lesson.id}`);
      assert.equal(lesson.unmappedHskIds, undefined, `Lesson must not have legacy unmappedHskIds array: ${lesson.id}`);
      assert.ok(Array.isArray(lesson.vocabItems), `Lesson missing vocabItems: ${lesson.id}`);
      assert.ok(Array.isArray(lesson.grammarItems), `Lesson missing grammarItems: ${lesson.id}`);

      for (const vi of lesson.vocabItems) {
        currVocabCount++;
        const hw = hskMap.get(vi.hskId);
        assert.ok(hw, `CurriculumVocabItem dangling hskId: ${vi.hskId}`);
        assert.equal(vi.mappingStatus, hw.mappingStatus, `Status mismatch for ${vi.hskId} in ${lesson.id}`);
        if (vi.mappingStatus === 'mapped') {
          currMappedV++;
          assert.ok(vi.mappingIds.length > 0, `Mapped vocabItem missing mappingIds: ${vi.hskId}`);
          for (const mid of vi.mappingIds) {
            const m = vocabMappingMap.get(mid);
            assert.ok(m && m.hskId === vi.hskId, `Dangling or mismatched mappingId ${mid} for ${vi.hskId}`);
          }
        } else {
          assert.equal(vi.mappingIds.length, 0, `Unmapped vocabItem has non-empty mappingIds: ${vi.hskId}`);
        }
      }

      for (const gi of lesson.grammarItems) {
        currGrammarCount++;
        const hg = hskGrammarMap.get(gi.hskGrammarId);
        assert.ok(hg, `CurriculumGrammarItem dangling hskGrammarId: ${gi.hskGrammarId}`);
        assert.equal(gi.mappingStatus, hg.mappingStatus, `Grammar status mismatch for ${gi.hskGrammarId}`);
        if (gi.mappingStatus === 'mapped') {
          currMappedG++;
          assert.ok(gi.grammarMappingIds.length > 0, `Mapped grammarItem missing ids: ${gi.hskGrammarId}`);
          for (const gmid of gi.grammarMappingIds) {
            const gm = grammarMappingMap.get(gmid);
            assert.ok(
              gm && gm.hskGrammarId === gi.hskGrammarId,
              `Dangling or mismatched grammarMappingId ${gmid} for ${gi.hskGrammarId}`,
            );
          }
        } else {
          assert.equal(gi.grammarMappingIds.length, 0, `Unmapped grammarItem has non-empty ids: ${gi.hskGrammarId}`);
        }
      }
    }
  }
  assert.equal(curriculum.totalLessons, lessonCount);
  assert.equal(curriculum.totalVocabItems, currVocabCount);
  assert.equal(curriculum.totalMappedVocab, currMappedV);
  assert.equal(curriculum.totalGrammarItems, currGrammarCount);
  assert.equal(curriculum.totalMappedGrammar, currMappedG);

  // 4b. Audit regression assertions (3 mandatory cases + systemic invariants)
  // Case 1: 点 (diǎn) HSK 1
  const dian = hskMap.get('zh:点');
  assert.ok(dian, 'Missing zh:点');
  assert.ok(dian.m.includes('giờ') && !dian.m.startsWith('ít'), `Regression #1: zh:点 m="${dian.m}"`);
  assert.ok(/o['’]clock/i.test(dian.mEn ?? ''), `Regression #1: zh:点 mEn="${dian.mEn}"`);
  assert.ok(dian.example && !dian.example.includes('一点儿'), `Regression #1: zh:点 example="${dian.example}"`);
  assert.equal(vocabMappingMap.get('m:zh:点|ja:点')?.kind, 'false_friend', 'Regression #1: 点↔点 must be false_friend');
  assert.ok(
    vocabMappingMap.get('m:zh:点|ja:点')?.note?.includes('一点儿'),
    'Regression #1: 点↔点 note must distinguish 一点儿',
  );
  assert.equal(vocabMappingMap.get('m:zh:点|ja:少し'), undefined, 'Regression #1: 点↔少し must be removed');
  assert.ok(vocabMappingMap.get('m:zh:一点儿|ja:少し'), 'Regression #1: 一点儿↔少し must exist');

  // Case 2: 年↔年 cognate vs 丈夫↔丈夫 false_friend control
  assert.equal(vocabMappingMap.get('m:zh:年|ja:年')?.kind, 'cognate', 'Regression #2: 年↔年 must be cognate');
  assert.equal(
    vocabMappingMap.get('m:zh:丈夫|ja:丈夫')?.kind,
    'false_friend',
    'Regression #2 control: 丈夫↔丈夫 must stay false_friend',
  );

  // Case 3: 了↔もう non-1:1 distinction & calibrated score
  const leMou = vocabMappingMap.get('m:zh:了|ja:もう');
  assert.ok(leMou && leMou.score <= 0.85, `Regression #3: 了↔もう score=${leMou?.score}`);
  assert.ok(
    leMou?.note?.includes('下雨了') && leMou.note.includes('雨が降ってきた') && leMou.note.includes('もう雨が降っている'),
    'Regression #3: 了↔もう note must contrast 下雨了 / 雨が降ってきた vs もう雨が降っている',
  );

  // Systemic quality & confirmed audit bug regressions
  for (const h of hankan.hsk) {
    assert.ok(!/&[a-z#0-9]+;/i.test(`${h.p} ${h.m} ${h.mEn ?? ''}`), `HTML entity in ${h.id}`);
    assert.ok(!/[ɑɡ]/.test(h.p), `IPA char in pinyin of ${h.id}: ${h.p}`);
    if (h.example) {
      assert.ok(!/汉语课堂|语言点大纲|主要内容是/.test(h.example), `Meta-speech example in ${h.id}: ${h.example}`);
    }
  }
  assert.equal(hskMap.get('zh:吃药')?.m, 'uống thuốc');
  assert.ok(!hskMap.get('zh:无动于衷')?.m.includes('rốn'));
  assert.equal(vocabMappingMap.get('m:zh:家具|ja:家具')?.kind, 'cognate');
  assert.equal(vocabMappingMap.get('m:zh:猫|ja:猫')?.kind, 'cognate');
  assert.equal(vocabMappingMap.get('m:zh:台风|ja:台風')?.kind, 'cognate');
  assert.equal(vocabMappingMap.get('m:zh:趣味|ja:趣味')?.kind, 'false_friend');
  assert.equal(jlptMap.get('ja:ガラス')?.m, 'kính, thủy tinh');
  assert.equal(jlptMap.get('ja:缶切り')?.r, 'かんきり');
  assert.ok(jlptMap.get('ja:風')?.m.includes('gió'), `ja:風 corrupted: ${jlptMap.get('ja:風')?.m}`);
  assert.ok(
    jlptMap.get('ja:降ります')?.r.includes('ふります') && jlptMap.get('ja:降ります')?.r.includes('おります'),
    `Multi-reading lost on ja:降ります: ${jlptMap.get('ja:降ります')?.r}`,
  );
  assert.equal(jlptGrammarMap.get('jg:n5-1-6')?.syn, 'N2 của N1');
  assert.ok(!jlptGrammarMap.get('jg:n4-37-5')?.ex.includes('Ngọc Tiệp'));
  assert.ok(jlptGrammarMap.get('jg:n4-41-1')?.ex.includes('いただきました'));
  assert.ok(!jlptGrammarMap.get('jg:n4-49-1')?.ex.includes('勤めます'));

  // 4c. Reopened evidence audit regressions (HSK occurrences + Hanzii VIP grammar)
  assert.equal(hankan.hsk.filter((h: any) => /·/.test(h.p)).length, 0, 'Stray middle-dot · left in HSK pinyin');
  assert.ok(hskMap.has('zh:包括') && hskMap.has('zh:词汇') && hskMap.has('zh:视频'), 'Restored Coursera m14 words missing');
  assert.equal(hskMap.get('zh:领带')?.m, 'cà vạt');
  assert.ok(hskMap.get('zh:灵感')?.m.includes('cảm hứng'), `zh:灵感 false friend: ${hskMap.get('zh:灵感')?.m}`);
  assert.ok(hskMap.get('zh:喂')?.m.includes('cho ăn'), `zh:喂 missing HSK 6 verb sense: ${hskMap.get('zh:喂')?.m}`);
  assert.ok(
    vocabMappingMap.get('m:zh:喂|ja:もしもし')?.note?.includes('cho ăn'),
    'Missing distinction note on 喂↔もしもし',
  );
  const allLessonsById = new Map<string, any>(
    curriculum.stages.flatMap((s: any) => s.lessons).map((l: any) => [l.id, l]),
  );
  const lessonItem = (lid: string, hid: string) =>
    allLessonsById.get(lid)?.vocabItems.find((v: any) => v.hskId === hid);
  assert.ok(lessonItem('hsk5-chinese-for-hsk5-m14-l01-p44', 'zh:包括'), 'Missing restored 包括 in p44');
  assert.ok(lessonItem('hsk5-chinese-for-hsk5-m14-l01-p44', 'zh:词汇'), 'Missing restored 词汇 in p44');
  assert.ok(lessonItem('hsk5-chinese-for-hsk5-m14-l01-p44', 'zh:以及'), 'Missing restored 以及 in p44');
  assert.ok(lessonItem('hsk6-chinese-for-hsk-6-m14-l01-p84', 'zh:视频'), 'Missing restored 视频 in p84');
  assert.ok(lessonItem('hsk6-chinese-for-hsk-6-m14-l01-p84', 'zh:喂')?.lessonM?.includes('cho ăn'), 'Missing HSK 6 verb sense on 喂');
  assert.ok(lessonItem('hsk1-hsk-1-m05-l25', 'zh:呀'), 'Missing restored *呀 in HSK 1 M5L4');
  assert.ok(lessonItem('hsk1-hsk-1-m02-l28', 'zh:会')?.lessonM?.includes('biết'), 'Missing HSK 1 M2L4 会 sense');
  assert.ok(lessonItem('hsk1-hsk-1-m06-l09', 'zh:会')?.lessonM?.includes('sẽ'), 'Missing HSK 1 M6L2 会 sense');
  assert.ok(lessonItem('hsk1-hsk-1-m03-l02', 'zh:分')?.lessonM?.includes('phút'), 'Missing HSK 1 M3L1 分 sense');
  assert.ok(lessonItem('hsk3-hsk-3-m02-l01', 'zh:分')?.lessonM?.includes('xu'), 'Missing HSK 3 M2L1 分 sense');
  assert.ok(lessonItem('hsk1-hsk-1-m05-l25', 'zh:喂')?.lessonM?.includes('alo'), 'Missing HSK 1 M5L4 喂 sense');
  assert.equal(curriculum.totalVocabItems, 6845, `Expected 6845 HSK occurrences, got ${curriculum.totalVocabItems}`);

  // 4d. Linear HSK <-> JLPT monotonic anchor regressions
  assert.ok(Array.isArray(curriculum.jlptAnchors) && curriculum.jlptAnchors.length === 50, 'Expected 50 jlptAnchors');
  const flatCoreOrder = new Map<string, number>();
  let coreOrd = 0;
  for (const st of curriculum.stages) {
    for (const l of st.lessons) {
      if (l.source.moduleIndex === 14) continue;
      flatCoreOrder.set(l.id, coreOrd++);
    }
  }
  let prevAnchorPos = -1;
  curriculum.jlptAnchors.forEach((a: any, idx: number) => {
    assert.equal(a.minnaLesson, idx + 1, `Expected Minna L${idx + 1}, got ${a.minnaLesson}`);
    assert.equal(a.jlptLevel, idx + 1 <= 25 ? 'N5' : 'N4');
    const pos = flatCoreOrder.get(a.afterHskLessonId);
    assert.ok(pos !== undefined, `Unknown anchor HSK lesson: ${a.afterHskLessonId}`);
    assert.ok(pos > prevAnchorPos, `Non-monotonic JLPT anchor at Minna L${a.minnaLesson}`);
    prevAnchorPos = pos;
  });
  assert.ok(curriculum.jlptAnchors[0].afterHskLessonId.startsWith('hsk1-'), 'Minna L1 must anchor in HSK 1');
  assert.ok(curriculum.jlptAnchors[3].afterHskLessonId.startsWith('hsk1-hsk-1-m03'), 'Minna L4 (time) must anchor in HSK 1 M3');

  // N3 grammar monotonic anchor regressions
  assert.ok(Array.isArray(curriculum.n3Anchors) && curriculum.n3Anchors.length === 28, `Expected 28 n3Anchors, got ${curriculum.n3Anchors?.length}`);
  const flatCore46Order = new Map<string, number>();
  let core46Ord = 0;
  for (const st of curriculum.stages) {
    if (st.id < 4) continue;
    for (const l of st.lessons) {
      if (l.source.moduleIndex === 14) continue;
      flatCore46Order.set(l.id, core46Ord++);
    }
  }
  let prevN3Pos = -1;
  const seenN3Ids = new Set<string>();
  curriculum.n3Anchors.forEach((a: any) => {
    assert.ok(!seenN3Ids.has(a.id), `Duplicate n3Anchor id: ${a.id}`);
    seenN3Ids.add(a.id);
    const pos = flatCore46Order.get(a.afterHskLessonId);
    assert.ok(pos !== undefined, `Unknown N3 anchor HSK lesson: ${a.afterHskLessonId}`);
    assert.ok(pos > prevN3Pos, `Non-monotonic N3 anchor at ${a.id}`);
    prevN3Pos = pos;
    for (const gid of a.grammarIds) {
      assert.ok(jlptGrammarMap.has(gid), `Dangling N3 grammarId ${gid} in ${a.id}`);
    }
  });

  // N3 Udemy vocab & curated Tier-1 Hanzi/Shinjitai mapping regressions
  const n3VocabWords = hankan.jlpt.filter((j: any) => j.level === 'N3');
  assert.equal(n3VocabWords.length, 567, `Expected 567 net-new N3 JlptWord entries, got ${n3VocabWords.length}`);
  const n3WithEn = n3VocabWords.filter((j: any) => typeof j.mEn === 'string' && j.mEn.trim().length > 0);
  assert.equal(n3WithEn.length, 567, `Expected all 567 N3 JlptWord entries to carry mEn, got ${n3WithEn.length}`);
  const jlptWithEnCount = hankan.jlpt.filter((j: any) => typeof j.mEn === 'string' && j.mEn.trim().length > 0).length;
  assert.ok(jlptWithEnCount >= 2200, `Expected >=2200 JLPT words with mEn (Udemy N3 + JMdict N5-N4), got ${jlptWithEnCount}`);
  assert.ok(/\bcut\b/i.test(jlptMap.get('ja:切ります')?.mEn ?? ''), `Missing JMdict mEn on ja:切ります`);
  assert.ok(/\bteacher\b/i.test(jlptMap.get('ja:教師')?.mEn ?? ''), `Missing JMdict mEn on ja:教師`);
  assert.ok(/company employee/i.test(jlptMap.get('ja:会社員')?.mEn ?? ''), `Missing JMdict mEn on ja:会社員`);
  assert.ok(/\byou\b/i.test(jlptMap.get('ja:あなた')?.mEn ?? ''), `Wrong/missing JMdict mEn on ja:あなた: ${jlptMap.get('ja:あなた')?.mEn}`);
  assert.ok(/\bfall\b/i.test(jlptMap.get('ja:降ります')?.mEn ?? '') && /\bdescend\b/i.test(jlptMap.get('ja:降ります')?.mEn ?? ''), `Missing multi-reading JMdict mEn on ja:降ります`);
  assert.ok(
    Array.isArray(curriculum.n3VocabAnchors) && curriculum.n3VocabAnchors.length === 20,
    `Expected 20 n3VocabAnchors (10 N3 + 10 N2), got ${curriculum.n3VocabAnchors?.length}`,
  );
  const n2VocabWords = hankan.jlpt.filter((j: any) => j.level === 'N2');
  assert.ok(n2VocabWords.length >= 600, `Expected >=600 Udemy N2 vocab words, got ${n2VocabWords.length}`);
  const n3WordIdSet = new Set<string>(n3VocabWords.map((j: any) => j.id));
  const n3VocabMaps = hankan.mappings.filter((m: any) => n3WordIdSet.has(m.jlptId));
  assert.ok(n3VocabMaps.length >= 130, `Expected >=130 Tier-1 N3 vocab mappings, got ${n3VocabMaps.length}`);
  for (const m of n3VocabMaps) {
    assert.ok(
      m.reason === 'hanzi_exact' || m.reason === 'hanzi_norm',
      `Unexpected non-Hanzi N3 mapping reason on ${m.id}: ${m.reason}`,
    );
  }
  const mapByPair = new Map<string, any>(hankan.mappings.map((m: any) => [`${m.hskId}|${m.jlptId}`, m]));
  for (const ffPair of ['zh:迷惑|ja:迷惑', 'zh:检讨|ja:検討', 'zh:深刻|ja:深刻', 'zh:别人|ja:別人', 'zh:贩卖|ja:販売']) {
    const m = mapByPair.get(ffPair);
    assert.equal(m?.kind, 'false_friend', `Expected N3 false_friend for ${ffPair}, got ${m?.kind}`);
    assert.ok(m?.note && m.note.length > 10, `Missing distinction note on N3 false_friend ${ffPair}`);
  }
  assert.equal(mapByPair.get('zh:突然|ja:突然')?.kind, 'cognate', 'Expected 突然 <-> 突然 to be cognate');
  assert.equal(mapByPair.get('zh:可能|ja:可能')?.kind, 'cognate', 'Expected 可能 <-> 可能 to be cognate');

  const hanziiGram = await readJson<any[]>(join(OUT_DIR, 'hanzii-premium/grammar.json'));
  assert.equal(hanziiGram.length, 1530, `Expected 1530 Hanzii grammar entries, got ${hanziiGram.length}`);
  const hgById = new Map<string, any>(hanziiGram.map((g) => [g.id, g]));
  assert.equal(hgById.get('3e44c17ca0544def9378e4e78bca3824')?.l, 'Li hợp');
  assert.ok(!hgById.get('3e44c17ca0544def9378e4e78bca3824')?.c[0].startsWith('c1.'));
  assert.ok(hgById.get('6bf1a356196440d0ad83d7f9fd56604c')?.c[4].includes('古典乐团'));
  assert.ok(!hgById.get('6bf1a356196440d0ad83d7f9fd56604c')?.c[4].includes('Đoàn kịch cổ điển'));
  assert.ok(hgById.get('5f091d8fa0d3425f981ba4b304de226f')?.c[3].includes('Cóng jīntiān qǐ'));
  assert.ok(hgById.get('d3ef368581d84ff299e07e5957d8404c')?.c[4].includes('老医生连同从北京'));
  assert.ok(hgById.get('4a7265e38d5a42f4839b2fad57d22518')?.c[4].includes('不必下跪'));
  assert.ok(hgById.get('bb1eb2d683b140e290bffd5c81602571')?.c[23].includes('从来没向银行'));
  assert.ok(hgById.get('bb1eb2d683b140e290bffd5c81602571')?.c[26].includes('写字楼'));
  const proseLeakRe = /(?:Replace with|Move this example|\(Thay bằng|\(Xóa dòng)/i;
  for (const g of hanziiGram) {
    assert.ok(!proseLeakRe.test(g.c.join('\n')), `Editorial prose leaked into Hanzii grammar ${g.id}`);
  }

  // 5. Deterministic random sample (35 mapped grammar items, 60 mapped vocab items)
  assert.ok(hankan.grammarMappings.length >= 35, 'Need >= 35 mapped grammar items for audit sample');
  assert.ok(hankan.mappings.length >= 60, 'Need >= 60 mapped vocab items for audit sample');

  const grammarSample = deterministicSample(hankan.grammarMappings, 35, 20261223).map((gm: any, idx: number) => {
    const h = hskGrammarMap.get(gm.hskGrammarId);
    const j = jlptGrammarMap.get(gm.jlptGrammarId);
    return {
      sampleIndex: idx + 1,
      mappingId: gm.id,
      kind: gm.kind,
      score: gm.score,
      note: gm.note,
      hsk: {
        id: h.id,
        level: h.l,
        title: h.t,
        structure: h.kw,
        use: h.use,
        examples: h.c,
        source: h.sources[0],
      },
      jlpt: {
        id: j.id,
        level: j.l,
        title: j.t,
        synopsis: j.syn,
        note: j.note,
        source: j.sources[0],
      },
    };
  });

  const vocabSample = deterministicSample(hankan.mappings, 60, 20261224).map((m: any, idx: number) => {
    const h = hskMap.get(m.hskId);
    const j = jlptMap.get(m.jlptId);
    return {
      sampleIndex: idx + 1,
      mappingId: m.id,
      kind: m.kind,
      reason: m.reason,
      score: m.score,
      note: m.note,
      hsk: {
        id: h.id,
        w: h.w,
        trad: h.trad,
        p: h.p,
        hv: h.hv,
        m: h.m,
        mEn: h.mEn,
        level: h.level,
        source: h.sources[0],
      },
      jlpt: {
        id: j.id,
        w: j.w,
        r: j.r,
        hv: j.hv,
        m: j.m,
        level: j.level,
        source: j.sources[0],
      },
    };
  });

  const sampleBundle = {
    generatedAt: new Date().toISOString(),
    seeds: { grammar: 20261223, vocab: 20261224 },
    counts: {
      grammarSampleSize: grammarSample.length,
      vocabSampleSize: vocabSample.length,
      totalVocabMappings: hankan.mappings.length,
      totalGrammarMappings: hankan.grammarMappings.length,
    },
    grammarSample,
    vocabSample,
  };

  await mkdir(dirname(sampleOutPath), { recursive: true });
  await writeFile(sampleOutPath, JSON.stringify(sampleBundle, null, 2));

  console.log('=== MAPPING REFERENTIAL & AUDIT VERIFICATION PASSED ===');
  console.log('Hankan stats:', hankan.stats);
  console.log(`Sample saved (${grammarSample.length} grammar, ${vocabSample.length} vocab): ${sampleOutPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
