// Automated integrity & anti-circularity verifier for Hankan reopened audit ledgers.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import {
  extractCenteredSentence,
  isLinkedLessonSupplement,
  normalizeLessonTitle,
  stripAttachmentFilenames,
} from './generate-audit-ledgers.ts';

const AUDIT_DIR = resolve('audit');
const OUT_DIR = resolve('public/data');

const VALID_VERIFICATION_STATUS = new Set([
  'verified_online_source',
  'verified_local_raw',
  'extracted_intermediate_only',
  'blocked_unverified',
]);
const VALID_HSK_FIX_STATUS = new Set(['ok', 'fixed', 'fixed_rule', 'added_from_raw', 'needs_review']);
const VALID_HANZII_FIX_STATUS = new Set([
  'ok',
  'fixed',
  'duplicate_deduped',
  'duplicate_content_in_source',
  'missing_in_source',
  'excluded_from_premium_build',
  'needs_review',
]);

async function readJson(p: string) {
  return JSON.parse(await readFile(p, 'utf8'));
}

async function main() {
  const [hankan, curriculum, hanziiBuilt, occLedger, sense931Ledger, hgLedger, masterLedger] = await Promise.all([
    readJson(join(OUT_DIR, 'hankan.json')),
    readJson(join(OUT_DIR, 'curriculum.json')),
    readJson(join(OUT_DIR, 'hanzii-premium/grammar.json')),
    readJson(join(AUDIT_DIR, 'hsk-vocab-occurrences-ledger.json')),
    readJson(join(AUDIT_DIR, 'hsk-reading-table-sense-audit.json')),
    readJson(join(AUDIT_DIR, 'hanzii-grammar-ledger.json')),
    readJson(join(AUDIT_DIR, 'hankan-audit-ledger.json')),
  ]);

  // 1. HSK vocab occurrences ledger: exact 1-to-1 coverage with curriculum.json
  assert.equal(
    occLedger.rows.length,
    curriculum.totalVocabItems,
    `Occurrence row count ${occLedger.rows.length} !== curriculum.totalVocabItems ${curriculum.totalVocabItems}`,
  );
  const hskIds = new Set<string>(hankan.hsk.map((h: any) => h.id));
  const lessonIds = new Set<string>(
    curriculum.stages.flatMap((s: any) => s.lessons.map((l: any) => l.id)),
  );
  const seenOccIds = new Set<string>();
  const reachedHskIds = new Set<string>();
  const fileExistsCache = new Map<string, boolean>();
  const checkRawFile = (p: string) => {
    if (!fileExistsCache.has(p)) fileExistsCache.set(p, existsSync(resolve(p)));
    return fileExistsCache.get(p)!;
  };

  let occVerified = 0;
  let occIntermediate = 0;
  for (const r of occLedger.rows) {
    assert.ok(!seenOccIds.has(r.occurrenceId), `Duplicate occurrenceId: ${r.occurrenceId}`);
    seenOccIds.add(r.occurrenceId);
    assert.ok(hskIds.has(r.hskId), `Orphan hskId in occ ledger: ${r.hskId}`);
    assert.ok(lessonIds.has(r.lessonId), `Orphan lessonId in occ ledger: ${r.lessonId}`);
    reachedHskIds.add(r.hskId);

    assert.ok(VALID_VERIFICATION_STATUS.has(r.sourceVerificationStatus), `Invalid status: ${r.sourceVerificationStatus}`);
    assert.ok(VALID_HSK_FIX_STATUS.has(r.fixStatus), `Invalid fixStatus: ${r.fixStatus}`);
    assert.equal(r.hadIndividualEvidenceBefore, false, `Expected honest hadIndividualEvidenceBefore=false on ${r.occurrenceId}`);

    // STRICT anti-circularity & same-lesson linkage gate
    if (r.sourceVerificationStatus === 'verified_local_raw' || r.sourceVerificationStatus === 'verified_online_source') {
      assert.ok(
        typeof r.rawSourcePath === 'string' && r.rawSourcePath.startsWith('data/raw/'),
        `Circular or non-raw path for verified row ${r.occurrenceId}: ${r.rawSourcePath}`,
      );
      assert.ok(!r.rawSourcePath.includes('public/data/'), `Circular public/data citation in ${r.occurrenceId}`);
      assert.ok(!/module_reading/i.test(r.rawPosition), `Disallowed cross-lesson module_reading on ${r.occurrenceId}`);
      assert.ok(checkRawFile(r.rawSourcePath), `Missing raw file on disk: ${r.rawSourcePath}`);
      assert.ok(typeof r.rawPosition === 'string' && r.rawPosition.trim().length > 0, `Missing rawPosition on ${r.occurrenceId}`);
      assert.ok(typeof r.rawSnippet === 'string' && r.rawSnippet.trim().length > 0, `Missing rawSnippet on ${r.occurrenceId}`);
      occVerified++;
    } else {
      occIntermediate++;
    }
  }
  assert.equal(reachedHskIds.size, hskIds.size, `Not all unique HSK words reachable from occ ledger: ${reachedHskIds.size}/${hskIds.size}`);

  // Regression tests for same-lesson linkage rule:
  // (a) A word found only in a DIFFERENT lesson's supplement in the same module MUST NOT auto-verify
  assert.equal(
    isLinkedLessonSupplement(
      { courseSlug: 'hsk-1', moduleIndex: 1, lessonIndex: 19, lessonTitle: 'Lesson 2 你是哪国人' },
      { courseSlug: 'hsk-1', moduleIndex: 1, lessonIndex: 15, lessonTitle: 'Lesson 1 你好', typeName: 'supplement' },
    ),
    false,
    'Cross-lesson supplement in same module must be rejected',
  );
  // (b) A companion reading supplement explicitly linked to the EXACT same lesson MUST be accepted
  assert.equal(
    isLinkedLessonSupplement(
      { courseSlug: 'hsk-1', moduleIndex: 1, lessonIndex: 6, lessonTitle: 'Lesson 1  你好' },
      { courseSlug: 'hsk-1', moduleIndex: 1, lessonIndex: 8, lessonTitle: 'Lesson 1 你好', typeName: 'supplement' },
    ),
    true,
    'Linked same-lesson companion supplement must be accepted',
  );
  // Verify on actual generated ledger: linked same-lesson supplement verified, ESfkA:出入 verified on slide, 4 unconfirmed stay intermediate
  const occById = new Map<string, any>(occLedger.rows.map((r: any) => [r.occurrenceId, r]));
  assert.equal(occById.get('hsk1-hsk-1-m01-l06#01:zh:你好')?.evidenceLinkBasis, 'linked_same_lesson_supplement');
  assert.equal(occById.get('hsk1-hsk-1-m01-l19#03:zh:国')?.evidenceItemId, 'Mvzwo', 'Must use Lesson 2 companion Mvzwo, not Lesson 1 YsTHi');
  assert.equal(occById.get('hsk6-chinese-for-hsk-6-m04-l03#06:zh:复述')?.evidenceItemId, '1BNz6', 'Must use Lesson 17 own zhText 1BNz6, not Lesson 16 28rxZ');
  assert.equal(occById.get('hsk6-chinese-for-hsk-6-m12-l02#05:zh:出入')?.sourceVerificationStatus, 'verified_local_raw');
  for (const keepInter of [
    'hsk3-hsk-3-part2-m02-l07#09:zh:节日',
    'hsk3-hsk-3-part2-m03-l10#03:zh:爬山',
    'hsk4-hsk-4-m08-l04#07:zh:仍然',
    'hsk6-chinese-for-hsk-6-m11-l03#08:zh:超纲',
  ]) {
    assert.equal(
      occById.get(keepInter)?.sourceVerificationStatus,
      'extracted_intermediate_only',
      `Expected ${keepInter} to remain extracted_intermediate_only`,
    );
  }
  assert.equal(normalizeLessonTitle('  Lesson 1  你好 '), 'Lesson 1 你好');
  assert.ok(!stripAttachmentFilenames('第2课(Text and Vocabulary).pdfDownload').includes('课'));
  assert.equal(
    extractCenteredSentence('第一段开头。 \r 第二段里有如日中天这个成语。 \r 第三段。', '如日中天'),
    '第二段里有如日中天这个成语。',
  );

  // 1d. Phase 3 & 4 contextual meaning audit regressions (931 baseline rows + no generic senseBasis + no truncation before target word)
  assert.equal(sense931Ledger.totalBaselineRows, 931, `Expected 931 sense-audit rows, got ${sense931Ledger.totalBaselineRows}`);
  assert.equal(sense931Ledger.rows.length, 931);
  const rawHsk6 = await readJson(resolve('data/raw/coursera/chinese-for-hsk-6.json'));
  let raw28rxZText = '';
  for (const m of rawHsk6.modules ?? []) {
    for (const it of m.items ?? []) {
      if (it.itemId === '28rxZ') raw28rxZText = it.rawText ?? '';
    }
  }
  const seen931 = new Set<string>();
  const VALID_CTX = new Set(['table_gloss_only', 'table_plus_context', 'sentence_or_dialogue', 'lecture_transcript']);
  for (const r of sense931Ledger.rows) {
    assert.ok(!seen931.has(r.occurrenceId), `Duplicate 931 sense-audit ID: ${r.occurrenceId}`);
    seen931.add(r.occurrenceId);
    assert.ok(occById.has(r.occurrenceId), `Orphan 931 ID not in occurrences ledger: ${r.occurrenceId}`);
    assert.ok(
      ['verified_meaning_ok', 'fixed_meaning_ok', 'confirmed_wrong_unfixed', 'insufficient_context'].includes(
        r.meaningVerdict,
      ),
      `Invalid meaningVerdict on ${r.occurrenceId}: ${r.meaningVerdict}`,
    );
    assert.ok(VALID_CTX.has(r.contextLevel), `Invalid contextLevel on ${r.occurrenceId}: ${r.contextLevel}`);
    assert.ok(typeof r.senseBasis === 'string' && r.senseBasis.trim().length >= 25, `Too short senseBasis on ${r.occurrenceId}`);
    assert.ok(!/^Đã đối chiếu trực tiếp/.test(r.senseBasis), `Generic boilerplate senseBasis left on ${r.occurrenceId}`);
    assert.ok(
      typeof r.sourceRowText === 'string' && r.sourceRowText.includes(r.w),
      `sourceRowText does not contain target word ${r.w} on ${r.occurrenceId}: ${r.sourceRowText}`,
    );
    if (r.evidenceItemId === '28rxZ' && r.w !== '缩写') {
      assert.ok(
        raw28rxZText.includes(r.sourceRowText),
        `28rxZ excerpt mismatch with raw Coursera text on ${r.occurrenceId}`,
      );
    }
  }
  // Filename-only PDF hit for 课 in HSK 2 M1L2 must resolve to lecture zhText (c3JAW), never .pdfDownload
  const keOcc = occById.get('hsk2-hsk-2-m01-l07#09:zh:课');
  assert.equal(keOcc?.generationRule, 'coursera_lecture_zh_transcript');
  assert.equal(keOcc?.evidenceItemId, 'c3JAW');
  assert.ok(!/\.pdfDownload/i.test(keOcc?.rawSnippet ?? ''));
  // Multi-lesson same-form / different-meaning regressions
  assert.ok(occById.get('hsk1-hsk-1-m01-l06#02:zh:叫')?.learnerLessonValue.includes('gọi là'));
  assert.ok(occById.get('hsk1-hsk-1-m06-l34#09:zh:叫')?.learnerLessonValue.includes('rủ'));
  assert.ok(occById.get('hsk3-hsk-3-m01-l19#01:zh:一般')?.learnerLessonValue.includes('usually'));
  assert.ok(occById.get('hsk3-hsk-3-part2-m04-l04#07:zh:一般')?.learnerLessonValue.includes('bình thường'));
  assert.ok(occById.get('hsk3-hsk-3-m02-l13#02:zh:应该')?.learnerLessonValue.includes('chắc là'));
  assert.ok(occById.get('hsk4-hsk-4-m06-l06#10:zh:空')?.learnerLessonValue.includes('kòng'));
  assert.ok(occById.get('hsk4-hsk-4-m06-l11#06:zh:主意')?.learnerLessonValue.startsWith('zhǔyi'));
  assert.ok(!occById.get('hsk4-hsk-4-m03-l21#12:zh:辣')?.learnerLessonValue.includes('nóng'));
  assert.ok(!occById.get('hsk4-hsk-4-m04-l11#01:zh:无')?.learnerLessonValue.includes('regardless'));
  assert.ok(occById.get('hsk4-hsk-4-m04-l01#18:zh:害')?.learnerLessonValue.includes('厉害'));
  assert.ok(occById.get('hsk4-hsk-4-m01-l01#03:zh:肯定')?.learnerLessonValue.includes('chắc chắn'));
  assert.ok(occById.get('hsk4-hsk-4-m01-l11#16:zh:擦')?.learnerLessonValue.includes('cọ xước'));
  assert.ok(occById.get('hsk4-hsk-4-m01-l11#02:zh:导游')?.learnerLessonValue.includes('hướng dẫn viên du lịch'));
  assert.ok(occById.get('hsk3-hsk-3-m05-l19#12:zh:除了')?.learnerLessonValue.includes('trừ ... ra'));
  assert.ok(occById.get('hsk4-hsk-4-m03-l01#01:zh:当')?.learnerLessonValue.startsWith('dāng | m:khi, lúc'));
  assert.ok(!occById.get('hsk4-hsk-4-m03-l01#01:zh:当')?.learnerLessonValue.includes('coi như'));
  // All 4 extracted_intermediate_only occurrences must carry explicit provenance notes for learners
  for (const keepInter of [
    'hsk3-hsk-3-part2-m02-l07#09:zh:节日',
    'hsk3-hsk-3-part2-m03-l10#03:zh:爬山',
    'hsk4-hsk-4-m08-l04#07:zh:仍然',
    'hsk6-chinese-for-hsk-6-m11-l03#08:zh:超纲',
  ]) {
    assert.ok(
      occById.get(keepInter)?.hasLessonSenseOverride === true,
      `Expected ${keepInter} to carry explicit learner provenance override`,
    );
  }

  // 2. Hanzii grammar ledger: exact reconciliation with raw VIP (1531) + built (1530) + free (204)
  const vipBuiltRows = hgLedger.rows.filter((r: any) => r.bucket === 'vip_built');
  const vipDupRows = hgLedger.rows.filter((r: any) => r.bucket === 'vip_duplicate');
  const freeRows = hgLedger.rows.filter((r: any) => r.bucket === 'free_excluded');
  assert.equal(vipBuiltRows.length, hanziiBuilt.length, `vip_built ${vipBuiltRows.length} !== built ${hanziiBuilt.length}`);
  assert.equal(vipBuiltRows.length, 1530);
  assert.equal(vipDupRows.length, 1);
  assert.equal(freeRows.length, 204);
  assert.equal(hgLedger.rows.length, 1735);

  const seenEntryKeys = new Set<string>();
  const seenBuiltIdx = new Set<number>();
  const builtIds = new Set<string>(hanziiBuilt.map((g: any) => g.id));
  for (const r of hgLedger.rows) {
    assert.ok(!seenEntryKeys.has(r.entryKey), `Duplicate entryKey: ${r.entryKey}`);
    seenEntryKeys.add(r.entryKey);
    assert.ok(VALID_VERIFICATION_STATUS.has(r.sourceVerificationStatus), `Invalid HG verification status: ${r.sourceVerificationStatus}`);
    assert.ok(VALID_HANZII_FIX_STATUS.has(r.fixStatus), `Invalid HG fixStatus: ${r.fixStatus}`);
    if (r.bucket === 'vip_built') {
      assert.ok(builtIds.has(r.internalId), `Orphan built internalId: ${r.internalId}`);
      assert.ok(!seenBuiltIdx.has(r.builtIndex), `Duplicate builtIndex: ${r.builtIndex}`);
      seenBuiltIdx.add(r.builtIndex);
    }
    if (r.sourceVerificationStatus === 'verified_local_raw') {
      assert.ok(r.rawSourcePath.startsWith('data/raw/'), `Non-raw path on HG row ${r.entryKey}`);
      assert.ok(checkRawFile(r.rawSourcePath), `Missing HG raw file: ${r.rawSourcePath}`);
      assert.ok(typeof r.rawPosition === 'string' && r.rawPosition.trim().length > 0);
      assert.ok(typeof r.rawSnippet === 'string' && r.rawSnippet.trim().length > 0);
    }
  }

  // 3. Master ledger links & CSV existence check
  assert.ok(masterLedger.linkedLedgers?.hskVocabOccurrences?.rows === occLedger.rows.length);
  assert.ok(masterLedger.linkedLedgers?.hanziiGrammar?.rows === hgLedger.rows.length);
  for (const fn of [
    'hsk-vocab-occurrences-ledger.csv',
    'hsk-reading-table-sense-audit.json',
    'hsk-reading-table-sense-audit.csv',
    'hanzii-grammar-ledger.csv',
    'hankan-audit-ledger.csv',
    'hsk-lessons-summary.md',
  ]) {
    assert.ok(existsSync(join(AUDIT_DIR, fn)), `Missing deliverable: audit/${fn}`);
  }

  console.log('=== AUDIT LEDGER VERIFICATION PASSED ===');
  console.log({
    hskOccurrences: occLedger.rows.length,
    uniqueHskWordsReached: reachedHskIds.size,
    occVerifiedLocalRaw: occVerified,
    occIntermediateOnly: occIntermediate,
    hanziiTotalRows: hgLedger.rows.length,
    hanziiVipBuilt: vipBuiltRows.length,
    hanziiVipDup: vipDupRows.length,
    hanziiFreeExcluded: freeRows.length,
    masterLedgerRows: masterLedger.rows.length,
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
