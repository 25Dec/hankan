import assert from 'node:assert/strict';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';

const OUT_DIR = resolve('public/data');
const DEFAULT_SAMPLE_OUT =
  'C:\\Users\\thien\\.gemini\\antigravity\\scratch\\teamwork_tmp\\b2c28b57-44e1-4dd2-9451-22f18d6583d4\\mapping-sample.json';

const CJK_RE = /[\u3400-\u9fff\uf900-\ufaff]/;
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

  const [hankan, curriculum, jlptGrammar, hskGrammar, strokeOrder, strokeStat] = await Promise.all([
    readJson<any>(join(OUT_DIR, 'hankan.json')),
    readJson<any>(join(OUT_DIR, 'curriculum.json')),
    readJson<any[]>(join(OUT_DIR, 'grammar.json')),
    readJson<any[]>(join(OUT_DIR, 'hsk-grammar.json')),
    readJson<any>(join(OUT_DIR, 'stroke-order.json')),
    stat(join(OUT_DIR, 'stroke-order.json')),
  ]);

  // Verify preserved LibraryView static assets remain untouched
  for (const preserved of ['kanji.json', 'jp-extras.json', 'specialized/index.json']) {
    const st = await stat(join(OUT_DIR, preserved));
    assert.ok(st.size > 0, `Preserved asset missing or empty: ${preserved}`);
  }

  // 1. Validate top-level dataset versions & sizes
  assert.equal(hankan.version, 3, 'hankan.json must be version 3');
  assert.equal(curriculum.version, 2, 'curriculum.json must be version 2');
  assert.equal(curriculum.stages.length, 6, 'curriculum.json must have 6 HSK stages');
  assert.equal(strokeOrder.version, 1, 'stroke-order.json must be version 1');
  assert.ok(
    strokeStat.size <= 10 * 1024 * 1024,
    `stroke-order.json exceeds 10 MB (${strokeStat.size} bytes)`,
  );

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
    assert.ok(j.level === 'N5' || j.level === 'N4', `JLPT vocab out of N5-N4 scope: ${j.id} (${j.level})`);
    assert.ok(Array.isArray(j.sources) && j.sources.length > 0, `JlptWord missing sources: ${j.id}`);
  }
  for (const jg of jlptGrammar) {
    assert.ok(jg.l === 'N5' || jg.l === 'N4', `JLPT grammar out of N5-N4 scope: ${jg.id} (${jg.l})`);
    assert.ok(Array.isArray(jg.sources) && jg.sources.length > 0, `GrammarEntry missing sources: ${jg.id}`);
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

  // 5. Stroke-order 100% Hanzi coverage / explicit missingChars check
  const vocabHanzi = new Set<string>();
  for (const h of hankan.hsk) {
    for (const ch of h.w) if (CJK_RE.test(ch)) vocabHanzi.add(ch);
    if (h.trad) for (const ch of h.trad) if (CJK_RE.test(ch)) vocabHanzi.add(ch);
  }
  const missingSet = new Set<string>(strokeOrder.missingChars.map((m: any) => m.char));
  assert.equal(strokeOrder.totalVocabHanzi, vocabHanzi.size);
  assert.equal(strokeOrder.coveredCount, Object.keys(strokeOrder.chars).length);
  assert.equal(strokeOrder.coveredCount + strokeOrder.missingChars.length, vocabHanzi.size);
  for (const ch of vocabHanzi) {
    const entry = strokeOrder.chars[ch];
    if (entry) {
      const vb = entry.vb ?? strokeOrder.defaultVb;
      assert.ok(vb && Array.isArray(entry.s) && entry.s.length > 0, `Invalid stroke entry for ${ch}`);
    } else {
      assert.ok(missingSet.has(ch), `Uncovered Hanzi ${ch} missing from missingChars`);
    }
  }

  // 6. Deterministic random sample (35 mapped grammar items, 60 mapped vocab items)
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
  console.log(
    `Stroke order: ${strokeOrder.coveredCount}/${strokeOrder.totalVocabHanzi} Hanzi covered (${strokeOrder.missingChars.length} missing), ${(strokeStat.size / 1024 / 1024).toFixed(2)} MB`,
  );
  console.log(`Sample saved (${grammarSample.length} grammar, ${vocabSample.length} vocab): ${sampleOutPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
