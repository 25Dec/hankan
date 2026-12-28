// Automated integrity & anti-circularity verifier for Hankan reopened audit ledgers.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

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
  const [hankan, curriculum, hanziiBuilt, occLedger, hgLedger, masterLedger] = await Promise.all([
    readJson(join(OUT_DIR, 'hankan.json')),
    readJson(join(OUT_DIR, 'curriculum.json')),
    readJson(join(OUT_DIR, 'hanzii-premium/grammar.json')),
    readJson(join(AUDIT_DIR, 'hsk-vocab-occurrences-ledger.json')),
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

    // STRICT anti-circularity gate
    if (r.sourceVerificationStatus === 'verified_local_raw' || r.sourceVerificationStatus === 'verified_online_source') {
      assert.ok(
        typeof r.rawSourcePath === 'string' && r.rawSourcePath.startsWith('data/raw/'),
        `Circular or non-raw path for verified row ${r.occurrenceId}: ${r.rawSourcePath}`,
      );
      assert.ok(!r.rawSourcePath.includes('public/data/'), `Circular public/data citation in ${r.occurrenceId}`);
      assert.ok(checkRawFile(r.rawSourcePath), `Missing raw file on disk: ${r.rawSourcePath}`);
      assert.ok(typeof r.rawPosition === 'string' && r.rawPosition.trim().length > 0, `Missing rawPosition on ${r.occurrenceId}`);
      assert.ok(typeof r.rawSnippet === 'string' && r.rawSnippet.trim().length > 0, `Missing rawSnippet on ${r.occurrenceId}`);
      occVerified++;
    } else {
      occIntermediate++;
    }
  }
  assert.equal(reachedHskIds.size, hskIds.size, `Not all unique HSK words reachable from occ ledger: ${reachedHskIds.size}/${hskIds.size}`);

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
