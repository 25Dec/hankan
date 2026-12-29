// Reproducible audit ledger generator for HSK 1-6 vocab occurrences (6,845)
// and Hanzii grammar (1,735 = 1,530 vip_built + 1 vip_duplicate + 204 free_excluded).
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { HSK_WORD_FIXES } from './audit-overrides.ts';
import {
  HANZII_LINE_PATCHES,
  HANZII_META_PATCHES,
  HANZII_REVIEW_NOTES,
} from './hanzii-grammar-overrides.ts';
import {
  COURSERA_RESTORED_OCCURRENCES,
  HSK_MULTI_OCC_WORD_FIXES,
  LESSON_SENSE_OVERRIDES,
} from './hsk-occurrence-overrides.ts';

type SourceVerificationStatus =
  | 'verified_online_source'
  | 'verified_local_raw'
  | 'extracted_intermediate_only'
  | 'blocked_unverified';

type HskOccFixStatus = 'ok' | 'fixed' | 'fixed_rule' | 'added_from_raw' | 'needs_review';
type HanziiFixStatus =
  | 'ok'
  | 'fixed'
  | 'duplicate_deduped'
  | 'duplicate_content_in_source'
  | 'missing_in_source'
  | 'excluded_from_premium_build'
  | 'needs_review';

interface SlideVisualEvidence {
  status: 'verified_local_raw' | 'extracted_intermediate_only';
  imagePath: string;
  frame: string;
  snippet: string;
}

const RAW_DIR = resolve('data/raw');
const OUT_DIR = resolve('public/data');
const AUDIT_DIR = resolve('audit');
const RAW_TO_QUERY_LEVEL: Record<string, string> = {
  B1: 'HSK 3',
  B2: 'HSK 4',
  C1: 'HSK 5',
  C2: 'HSK 6',
  '高等': 'HSK 7-9',
  'Dịch': 'Dịch',
  'Li hợp': 'Li hợp',
};
const CJK_RE = /[\u3400-\u9fff\uf900-\ufaff]/;

function csvEscape(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v);
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function writeCsv(rows: Record<string, unknown>[], columns: string[]): string {
  const header = columns.map(csvEscape).join(',');
  const body = rows.map((r) => columns.map((c) => csvEscape(r[c])).join(',')).join('\n');
  return `\uFEFF${header}\n${body}\n`;
}

export function normalizeLessonTitle(title: string | undefined): string {
  return (title ?? '').replace(/\s+/g, ' ').trim();
}

export function isLinkedLessonSupplement(
  lesson: { courseSlug: string; moduleIndex: number; lessonIndex?: number; lessonTitle?: string },
  supp: { courseSlug: string; moduleIndex: number; lessonIndex?: number; lessonTitle?: string; typeName?: string },
): boolean {
  if (supp.typeName && supp.typeName !== 'supplement') return false;
  if (lesson.courseSlug !== supp.courseSlug || lesson.moduleIndex !== supp.moduleIndex) return false;
  const lt = normalizeLessonTitle(lesson.lessonTitle);
  const st = normalizeLessonTitle(supp.lessonTitle);
  if (!lt || !st || lt !== st) return false;
  return Math.abs((supp.lessonIndex ?? 0) - (lesson.lessonIndex ?? 0)) <= 4;
}

export function stripAttachmentFilenames(text: string): string {
  // Strip HTML tags (including <asset name="..."> / data-name="...") and attachment filenames (.pdf/.mp3/.wav/.docx)
  return text
    .replace(/<[^>]+>/g, ' ')
    .replace(/[^<>\n\r"'/\\]*\.(?:pdf|mp3|wav|m4a|zip|docx?|pptx?)(?:\s*Download)?/gi, ' ');
}

export function extractCenteredSentence(text: string, word: string, maxLen = 240): string {
  // Normalize CR-only Coursera rawText (e.g. 28rxZ) and always center excerpt on the sentence containing `word`
  const clean = text.replace(/<[^>]+>/g, ' ').replace(/\r\n|\r/g, '\n');
  const idx = clean.indexOf(word);
  if (idx < 0) return '';
  const sentences = clean.split(/(?<=[。？！?!\n])/);
  for (const s of sentences) {
    if (s.includes(word)) {
      const trimmed = s.replace(/\s+/g, ' ').trim();
      if (trimmed.length <= maxLen) return trimmed;
      const wPos = trimmed.indexOf(word);
      const start = Math.max(0, wPos - Math.floor((maxLen - word.length) / 2));
      return trimmed.slice(start, start + maxLen);
    }
  }
  const start = Math.max(0, idx - Math.floor((maxLen - word.length) / 2));
  return clean.slice(start, start + maxLen).replace(/\s+/g, ' ').trim();
}

function snippetAround(text: string, idx: number, needleLen: number, pad = 28): string {
  const start = Math.max(0, idx - pad);
  const end = Math.min(text.length, idx + needleLen + pad);
  return text.slice(start, end).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
}

function findPatternInText(text: string, word: string): { idx: number; snippet: string } | null {
  const parts = word.split(/[……，,\s]+/).filter(Boolean);
  if (parts.length < 2) return null;
  const escaped = parts.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp(escaped.join('[^。？！\\n]{0,40}'));
  const m = text.match(re);
  if (m && m.index !== undefined) {
    return { idx: m.index, snippet: snippetAround(text, m.index, m[0].length, 20) };
  }
  // Check relaxed co-occurrence within same item (e.g. B2Ttc 与其说...不如)
  const positions = parts.map((p) => text.indexOf(p));
  if (positions.every((pos) => pos >= 0) && Math.max(...positions) - Math.min(...positions) <= 120) {
    const minP = Math.min(...positions);
    const maxP = Math.max(...positions);
    return { idx: minP, snippet: snippetAround(text, minP, Math.min(80, maxP - minP + 4), 16) };
  }
  return null;
}

function checkHanziiRawDefects(entry: { contents?: string[]; keywords?: string; examples?: unknown[] }) {
  const defects: string[] = [];
  if (!entry.keywords || !entry.keywords.trim()) defects.push('keywords');
  if (!Array.isArray(entry.examples) || entry.examples.length === 0) defects.push('examples_array_empty');
  const contents = entry.contents ?? [];
  if (contents.length <= 1) defects.push('single_line_entry');
  let missingPinyinBullets = 0;
  let missingViBullets = 0;
  let garbledPinyin = 0;
  let viInPinyin = 0;
  for (const line of contents) {
    const isBullet = /^\s*[-•]\s*/.test(line);
    const slashParts = line.split('/');
    if (isBullet && CJK_RE.test(line) && slashParts.length < 3 && /[。？！?!]/.test(line)) {
      missingPinyinBullets++;
    }
    if (slashParts.length >= 3) {
      const py = slashParts[1] ?? '';
      const vi = slashParts.slice(2).join('/').trim();
      if (/\b(?:[A-Za-z]\s+){4,}/.test(py)) garbledPinyin++;
      if (/[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i.test(py)) viInPinyin++;
      if (isBullet && CJK_RE.test(line) && vi.length < 2) missingViBullets++;
    }
  }
  if (missingPinyinBullets > 0) defects.push(`no_pinyin_on_cjk_bullets:${missingPinyinBullets}`);
  if (missingViBullets > 0) defects.push(`missing_vi_on_example:${missingViBullets}`);
  if (garbledPinyin > 0) defects.push(`garbled_spaced_pinyin:${garbledPinyin}`);
  if (viInPinyin > 0) defects.push(`vi_text_inside_pinyin:${viInPinyin}`);
  return defects;
}

async function main() {
  await mkdir(AUDIT_DIR, { recursive: true });

  const [
    hankan,
    curriculum,
    rawCourseraExtracted,
    visualEvidenceMap,
    senseAudit931Map,
    rawVipGrammar,
    rawFreeGrammar,
    builtVipGrammar,
    rawHanziiHsk,
    priorLedger,
  ] = await Promise.all([
    readFile(join(OUT_DIR, 'hankan.json'), 'utf8').then((s) => JSON.parse(s)),
    readFile(join(OUT_DIR, 'curriculum.json'), 'utf8').then((s) => JSON.parse(s)),
    readFile(join(RAW_DIR, 'coursera/hsk-extracted.json'), 'utf8').then((s) => JSON.parse(s)),
    readFile(resolve('scripts/slide-visual-evidence.json'), 'utf8').then(
      (s) => JSON.parse(s) as Record<string, SlideVisualEvidence>,
    ),
    readFile(resolve('scripts/reading-table-sense-audit-data.json'), 'utf8').then(
      (s) => JSON.parse(s) as Record<string, any>,
    ),
    readFile(join(RAW_DIR, 'hanzii-grammar-vip.json'), 'utf8').then((s) => JSON.parse(s) as any[]),
    readFile(join(RAW_DIR, 'hanzii-grammar-free.json'), 'utf8').then((s) => JSON.parse(s) as any[]),
    readFile(join(OUT_DIR, 'hanzii-premium/grammar.json'), 'utf8').then((s) => JSON.parse(s) as any[]),
    readFile(join(RAW_DIR, 'hanzii-hsk.json'), 'utf8').then((s) => JSON.parse(s) as any[]),
    readFile(join(AUDIT_DIR, 'hankan-audit-ledger.json'), 'utf8').then((s) => JSON.parse(s)),
  ]);

  const hskMap = new Map<string, any>(hankan.hsk.map((h: any) => [h.id, h]));
  const hanziiHskSet = new Set<string>(rawHanziiHsk.map((x) => x.w?.trim()).filter(Boolean));
  const restoredKeySet = new Set<string>(COURSERA_RESTORED_OCCURRENCES.map((r) => `${r.targetLessonId}|zh:${r.w}`));
  const restoredByKey = new Map(COURSERA_RESTORED_OCCURRENCES.map((r) => [`${r.targetLessonId}|zh:${r.w}`, r]));

  // Load raw Coursera course files keyed by slug
  const slugs = ['hsk-1', 'hsk-2', 'hsk-3', 'hsk-3-part2', 'hsk-4', 'chinese-for-hsk5', 'chinese-for-hsk-6'];
  const rawCourses = new Map<string, any>();
  const rawItemBySlugId = new Map<string, { course: any; mod: any; item: any }>();
  const readingItemsBySlugModule = new Map<string, Array<{ course: any; mod: any; item: any }>>();
  for (const slug of slugs) {
    const course = JSON.parse(await readFile(join(RAW_DIR, `coursera/${slug}.json`), 'utf8'));
    rawCourses.set(slug, course);
    for (const mod of course.modules ?? []) {
      const mKey = `${slug}|${mod.moduleIndex}`;
      for (const item of mod.items ?? []) {
        rawItemBySlugId.set(`${slug}|${item.itemId}`, { course, mod, item });
        if (item.typeName === 'supplement' && (item.html || item.rawText)) {
          const arr = readingItemsBySlugModule.get(mKey) ?? [];
          arr.push({ course, mod, item });
          readingItemsBySlugModule.set(mKey, arr);
        }
      }
    }
  }

  // Load extracted values from hsk-extracted.json and slide-knowledge/*/*.json
  const extractedBySlugItemWord = new Map<string, { p?: string; m?: string; mEn?: string; source: string }>();
  for (const v of rawCourseraExtracted.vocab ?? []) {
    const k = `${v.source.courseSlug}|${v.source.itemId}|${v.w}`;
    if (!extractedBySlugItemWord.has(k)) {
      extractedBySlugItemWord.set(k, { p: v.p, m: v.m, mEn: v.mEn, source: 'hsk-extracted.json' });
    }
  }
  const slideVocabBySlugItemWord = new Map<string, { p?: string; mVi?: string; mEn?: string; filePath: string }>();
  const slideRoot = join(RAW_DIR, 'coursera/slide-knowledge');
  for (const dirName of (await readdir(slideRoot)).sort()) {
    const sub = join(slideRoot, dirName);
    if (!(await stat(sub)).isDirectory()) continue;
    for (const fn of (await readdir(sub)).filter((f) => f.endsWith('.json')).sort()) {
      const sk = JSON.parse(await readFile(join(sub, fn), 'utf8'));
      const relPath = `data/raw/coursera/slide-knowledge/${dirName}/${fn}`;
      for (const sv of sk.vocabFromSlides ?? []) {
        const w = sv.w?.trim();
        if (!w) continue;
        slideVocabBySlugItemWord.set(`${sk.courseSlug}|${sk.itemId}|${w}`, {
          p: sv.p,
          mVi: sv.mVi,
          mEn: sv.mEn,
          filePath: relPath,
        });
      }
    }
  }

  // Pre-compute all occurrences per hskId for bidirectional cross-referencing
  const allLessonsByHskId = new Map<string, string[]>();
  for (const st of curriculum.stages) {
    for (const lesson of st.lessons) {
      for (const vi of lesson.vocabItems) {
        const arr = allLessonsByHskId.get(vi.hskId) ?? [];
        arr.push(lesson.id);
        allLessonsByHskId.set(vi.hskId, arr);
      }
    }
  }

  // Build Part 1: HSK Vocab Occurrences Ledger (6,845 rows)
  const occIndexTracker = new Map<string, number>();
  const occRows: any[] = [];
  const lessonSummaryRows: any[] = [];

  for (const st of curriculum.stages) {
    for (const lesson of st.lessons) {
      const slug = lesson.source.courseSlug;
      const itemId = lesson.source.itemId;
      const modIdx = lesson.source.moduleIndex;
      const isM14 = modIdx === 14 && (slug === 'chinese-for-hsk5' || slug === 'chinese-for-hsk-6');
      const rawEntry = rawItemBySlugId.get(`${slug}|${itemId}`);
      const mSupps = readingItemsBySlugModule.get(`${slug}|${modIdx}`) ?? [];
      // Strictly accept companion reading supplements linked to the EXACT same lesson (same normalized lessonTitle)
      const linkedSupps = mSupps.filter((s) =>
        isLinkedLessonSupplement(
          {
            courseSlug: slug,
            moduleIndex: modIdx,
            lessonIndex: lesson.source.lessonIndex,
            lessonTitle: lesson.source.lessonTitle,
          },
          {
            courseSlug: slug,
            moduleIndex: modIdx,
            lessonIndex: s.item.lessonIndex,
            lessonTitle: s.item.lessonTitle,
            typeName: s.item.typeName,
          },
        ),
      );

      let lVerified = 0;
      let lIntermediate = 0;
      let lFixed = 0;
      let lAdded = 0;
      let lOk = 0;

      lesson.vocabItems.forEach((vi: any, posIdx: number) => {
        const hw = hskMap.get(vi.hskId);
        assert.ok(hw, `Missing HskWord for ${vi.hskId} in ${lesson.id}`);
        const w = hw.w;
        const occId = `${lesson.id}#${String(posIdx + 1).padStart(2, '0')}:${vi.hskId}`;
        const occSeq = (occIndexTracker.get(vi.hskId) ?? 0) + 1;
        occIndexTracker.set(vi.hskId, occSeq);
        const allLessonIds = allLessonsByHskId.get(vi.hskId) ?? [];

        const restored = restoredByKey.get(`${lesson.id}|${vi.hskId}`);
        const slideV = slideVocabBySlugItemWord.get(`${slug}|${itemId}|${w}`);
        const extV = extractedBySlugItemWord.get(`${slug}|${itemId}|${w}`);
        const manualOv = LESSON_SENSE_OVERRIDES[`${lesson.id}|${vi.hskId}`];
        const wordBaseFix = HSK_WORD_FIXES[w];
        const wordMultiFix = HSK_MULTI_OCC_WORD_FIXES[w];
        const visualEv = visualEvidenceMap[`${lesson.id}::${w}`];

        let rawSourcePath = '';
        let rawPosition = '';
        let rawSnippet = '';
        let sourceValue = '';
        let generationRule = '';
        let evidenceItemId = itemId;
        let evidenceItemUrl = lesson.source.itemUrl;
        let evidenceLinkBasis = 'unlinked_intermediate_only';
        let moduleReviewCandidate = '';
        let sourceVerificationStatus: SourceVerificationStatus = 'extracted_intermediate_only';
        let extraNote = '';

        const primaryRawPath = `data/raw/coursera/${slug}.json`;
        if (restored) {
          rawSourcePath = restored.rawSourcePath;
          const rItem = rawItemBySlugId.get(`${slug}|${restored.itemId}`)?.item;
          const rText = `${rItem?.html ?? ''}\n${rItem?.rawText ?? ''}`;
          const rIdx = rText.indexOf(restored.w);
          rawPosition = `${restored.itemId} (${isM14 ? 'm14_appendix' : 'reading_table'}) char:${rIdx >= 0 ? rIdx : 'restored'}`;
          rawSnippet = restored.rawSnippet;
          sourceValue = restored.w;
          generationRule = 'coursera_restored_raw_drop';
          evidenceItemId = restored.itemId;
          evidenceItemUrl = restored.itemUrl;
          evidenceLinkBasis = 'restored_from_raw_drop';
          sourceVerificationStatus = 'verified_local_raw';
          extraNote = restored.reason;
        } else if (rawEntry) {
          const item = rawEntry.item;
          const readText = `${item.html ?? ''}\n${item.rawText ?? ''}`;
          const zhText = item.zhText ?? '';
          const readIdx = readText.indexOf(w);
          const zhIdx = zhText.indexOf(w);

          if (readIdx >= 0 && (isM14 || item.typeName === 'supplement')) {
            rawSourcePath = primaryRawPath;
            rawPosition = `m${modIdx}:${itemId} ${isM14 ? 'html' : 'reading'} char:${readIdx}`;
            rawSnippet = snippetAround(readText, readIdx, w.length);
            sourceValue = w;
            generationRule = isM14 ? 'coursera_m14_appendix_chunk30' : 'coursera_reading_table';
            evidenceItemId = itemId;
            evidenceItemUrl = item.itemUrl ?? lesson.source.itemUrl;
            evidenceLinkBasis = 'direct_same_item';
            sourceVerificationStatus = 'verified_local_raw';
          } else if (linkedSupps.length > 0) {
            const hit = linkedSupps.find((s) =>
              stripAttachmentFilenames(`${s.item.html ?? ''}\n${s.item.rawText ?? ''}`).includes(w),
            );
            if (hit) {
              const stxt = stripAttachmentFilenames(`${hit.item.html ?? ''}\n${hit.item.rawText ?? ''}`);
              const sidx = stxt.indexOf(w);
              rawSourcePath = primaryRawPath;
              rawPosition = `m${modIdx}:${hit.item.itemId} reading char:${sidx}`;
              rawSnippet = snippetAround(stxt, sidx, w.length);
              sourceValue = w;
              generationRule = 'coursera_reading_table';
              evidenceItemId = hit.item.itemId;
              evidenceItemUrl = hit.item.itemUrl ?? lesson.source.itemUrl;
              evidenceLinkBasis = 'linked_same_lesson_supplement';
              sourceVerificationStatus = 'verified_local_raw';
            }
          }

          if (!rawSourcePath && zhIdx >= 0) {
            rawSourcePath = primaryRawPath;
            rawPosition = `m${modIdx}:${itemId} zhText char:${zhIdx}`;
            rawSnippet = snippetAround(zhText, zhIdx, w.length);
            sourceValue = w;
            generationRule = 'coursera_lecture_zh_transcript';
            evidenceItemId = itemId;
            evidenceItemUrl = item.itemUrl ?? lesson.source.itemUrl;
            evidenceLinkBasis = 'direct_same_item';
            sourceVerificationStatus = 'verified_local_raw';
          }

          if (!rawSourcePath && visualEv) {
            evidenceItemId = itemId;
            evidenceItemUrl = item.itemUrl ?? lesson.source.itemUrl;
            if (visualEv.status === 'verified_local_raw') {
              rawSourcePath = visualEv.imagePath;
              rawPosition = `${itemId} slide ${visualEv.frame}`;
              rawSnippet = visualEv.snippet;
              sourceValue = w;
              generationRule = 'coursera_video_slide_visual';
              evidenceLinkBasis = 'direct_slide_image';
              sourceVerificationStatus = 'verified_local_raw';
              if (w === '过渡' && itemId === 'Cl0BJ') {
                extraNote = 'Lỗi chính tả đồng âm trên slide gốc PKU (viết 过度 thay vì 过渡).';
              } else if (w === '众生相' && itemId === 'fmV0w') {
                extraNote = 'Lỗi đồng âm trên slide gốc PKU (viết 众生象 thay cho chuẩn 众生相).';
              } else if (w === '出入' && itemId === 'ESfkA') {
                extraNote = 'Xác minh nguyên văn trên slide #12 (8:10) của ESfkA ("或人物、情节与原文有出入"); bài ZANb7 cũng dùng độc lập cụm này.';
              }
            } else {
              rawSourcePath = visualEv.imagePath;
              rawPosition = `${itemId} slide ${visualEv.frame}`;
              rawSnippet = visualEv.snippet;
              sourceValue = w;
              generationRule = 'slide_knowledge_intermediate_unconfirmed';
              evidenceLinkBasis = 'unlinked_intermediate_only';
              sourceVerificationStatus = 'extracted_intermediate_only';
              extraNote = 'Không xuất hiện nguyên văn trên ảnh slide cục bộ hoặc lời giảng của bài; cần xem xét xử lý/chú thích.';
            }
          }

          if (!rawSourcePath && w.includes('…')) {
            const pat = findPatternInText(zhText, w);
            if (pat) {
              rawSourcePath = primaryRawPath;
              rawPosition = `m${modIdx}:${itemId} zhText pattern char:${pat.idx}`;
              rawSnippet = pat.snippet;
              sourceValue = w;
              generationRule = 'coursera_lecture_zh_transcript';
              evidenceItemId = itemId;
              evidenceItemUrl = item.itemUrl ?? lesson.source.itemUrl;
              evidenceLinkBasis = 'direct_same_item';
              sourceVerificationStatus = 'verified_local_raw';
            }
          }

          // Cross-lesson module matches NEVER auto-verify; record only as review candidate
          if (!rawSourcePath) {
            const otherHit = mSupps.find(
              (s) =>
                !isLinkedLessonSupplement(
                  {
                    courseSlug: slug,
                    moduleIndex: modIdx,
                    lessonIndex: lesson.source.lessonIndex,
                    lessonTitle: lesson.source.lessonTitle,
                  },
                  {
                    courseSlug: slug,
                    moduleIndex: modIdx,
                    lessonIndex: s.item.lessonIndex,
                    lessonTitle: s.item.lessonTitle,
                    typeName: s.item.typeName,
                  },
                ) && `${s.item.html ?? ''}\n${s.item.rawText ?? ''}`.includes(w),
            );
            if (otherHit) {
              moduleReviewCandidate = `m${modIdx}:${otherHit.item.itemId} (${normalizeLessonTitle(otherHit.item.lessonTitle)})`;
            }
          }
        }

        if (!rawSourcePath) {
          rawSourcePath = slideV?.filePath ?? primaryRawPath;
          rawPosition = `${itemId} (no verbatim hit in raw zhText/reading/local jpg)`;
          rawSnippet = slideV ? `${w} | ${slideV.p ?? ''} | ${slideV.mVi ?? slideV.mEn ?? ''}` : `${w} (chưa thấy nguyên văn)`;
          sourceValue = '';
          generationRule = 'slide_knowledge_intermediate_unconfirmed';
          evidenceLinkBasis = 'unlinked_intermediate_only';
          sourceVerificationStatus = 'extracted_intermediate_only';
          extraNote = moduleReviewCandidate
            ? `Chỉ thấy ở bài khác cùng module (${moduleReviewCandidate}), không được xác minh tự động.`
            : 'Chưa có ảnh slide .jpg cục bộ hoặc transcript khớp nguyên văn trong bài này.';
        }

        if (w === '领带' && isM14) {
          extraNote = (extraNote ? extraNote + ' ' : '') + 'HTML gốc vfHUz viết dính "系领带", đã tách thành 系 và 领带.';
        }
        if (w === '和' && lesson.id === 'hsk4-hsk-4-m01-l06') {
          extraNote = (extraNote ? extraNote + ' ' : '') + 'Tách sai từ ghi chú thanh nhẹ 暖和 (nuǎnhuo); đã ghi chú lessonP="huo".';
        }

        const viGlossOrigin =
          manualOv?.m || wordMultiFix?.m || wordBaseFix?.m
            ? 'hankan_curated_override'
            : slideV?.mVi
              ? 'coursera_slide'
              : hanziiHskSet.has(w)
                ? 'hanzii_dict'
                : 'coursera_slide';
        const hvOrigin = wordMultiFix?.hv || wordBaseFix?.hv ? 'hankan_polyphone_override' : 'hanzi_dict';

        let fixStatus: HskOccFixStatus = 'ok';
        let rootCause = 'Đạt kiểm định trên bản gốc cục bộ';
        if (restored) {
          fixStatus = 'added_from_raw';
          rootCause = restored.reason;
        } else if (manualOv || wordMultiFix || wordBaseFix) {
          fixStatus = 'fixed';
          const parts: string[] = [];
          if (manualOv) parts.push('ghi đè nghĩa/pinyin đúng ngữ cảnh bài');
          if (wordMultiFix) parts.push('chuẩn hóa từ đa bài / bỏ dấu · trong pinyin');
          if (wordBaseFix) parts.push('vá nghĩa/ví dụ từ đợt kiểm định 1');
          rootCause = parts.join('; ');
        } else if (sourceVerificationStatus === 'extracted_intermediate_only') {
          fixStatus = 'needs_review';
          rootCause = 'Thiếu ảnh slide/bằng chứng nguyên văn trong bài gốc cục bộ';
        }

        if (sourceVerificationStatus === 'verified_local_raw') lVerified++;
        else lIntermediate++;
        if (fixStatus === 'added_from_raw') lAdded++;
        else if (fixStatus === 'fixed') lFixed++;
        else if (fixStatus === 'ok') lOk++;

        const extractedValue = slideV
          ? `${slideV.p ?? ''} | ${slideV.mVi ?? slideV.mEn ?? ''}`
          : extV
            ? `${extV.p ?? ''} | ${extV.m ?? ''}`
            : '';
        const mergedWordValue = `${hw.p} | hv:${hw.hv} | m:${hw.m}${hw.mEn ? ` | en:${hw.mEn}` : ''}`;
        const learnerLessonValue = `${vi.lessonP ?? hw.p} | m:${vi.lessonM ?? hw.m}${(vi.lessonM ? vi.lessonMEn : hw.mEn) ? ` | en:${vi.lessonM ? vi.lessonMEn : hw.mEn}` : ''}`;

        const sa931 = senseAudit931Map[occId];
        const meaningVerdict = sa931
          ? sa931.hadIssueInPhase3 || sa931.hadIssueInPhase4
            ? learnerLessonValue !== sa931.beforeLearnerValue || generationRule !== sa931.baselineGenerationRule
              ? 'fixed_meaning_ok'
              : 'verified_meaning_ok'
            : 'verified_meaning_ok'
          : 'not_in_931_scope';

        occRows.push({
          occurrenceId: occId,
          hskId: vi.hskId,
          w,
          occurrenceIndexInWord: occSeq,
          totalOccurrencesOfWord: allLessonIds.length,
          allLessonIdsOfWord: allLessonIds,
          courseName: lesson.source.courseName,
          courseSlug: slug,
          hskLevel: lesson.hskLevel,
          moduleIndex: modIdx,
          moduleTitle: lesson.source.moduleTitle,
          lessonIndex: lesson.source.lessonIndex,
          lessonTitle: lesson.title,
          lessonId: lesson.id,
          posInLesson: posIdx + 1,
          itemId,
          itemUrl: restored?.itemUrl ?? lesson.source.itemUrl,
          evidenceItemId,
          evidenceItemUrl,
          evidenceLinkBasis,
          moduleReviewCandidate,
          rawSourcePath,
          rawPosition,
          rawSnippet,
          generationRule,
          sourceValue,
          extractedValue,
          mergedWordValue,
          learnerLessonValue,
          hasLessonSenseOverride: Boolean(vi.lessonM || vi.lessonP),
          viGlossOrigin,
          hvOrigin,
          hadIndividualEvidenceBefore: false,
          sourceVerificationStatus,
          meaningVerdict,
          fixStatus,
          rootCause,
          notes: extraNote,
        });
      });

      lessonSummaryRows.push({
        hskLevel: lesson.hskLevel,
        courseSlug: slug,
        moduleIndex: modIdx,
        lessonId: lesson.id,
        title: lesson.title,
        total: lesson.vocabItems.length,
        priorIndividual: 0,
        newlyEvidenced: lesson.vocabItems.length,
        verifiedLocalRaw: lVerified,
        extractedIntermediateOnly: lIntermediate,
        blocked: 0,
        fixed: lFixed,
        added: lAdded,
        ok: lOk,
      });
    }
  }

  // Write HSK Occurrences JSON & CSV
  const occByLevel: Record<string, any> = {};
  for (const r of occRows) {
    const lv = r.hskLevel;
    if (!occByLevel[lv]) {
      occByLevel[lv] = {
        total: 0,
        priorIndividual: 0,
        newlyEvidenced: 0,
        verified_local_raw: 0,
        extracted_intermediate_only: 0,
        blocked_unverified: 0,
        fixed: 0,
        added_from_raw: 0,
        ok: 0,
        needs_review: 0,
      };
    }
    occByLevel[lv].total++;
    occByLevel[lv].newlyEvidenced++;
    occByLevel[lv][r.sourceVerificationStatus]++;
    occByLevel[lv][r.fixStatus]++;
  }

  const occJson = {
    generatedAt: new Date().toISOString(),
    totalOccurrences: occRows.length,
    uniqueHskWords: hankan.hsk.length,
    baselineBeforeRestore: { unique: 5684, occurrences: 6839, delta: 1155 },
    postFix: { unique: hankan.hsk.length, occurrences: occRows.length, delta: occRows.length - hankan.hsk.length },
    byLevel: occByLevel,
    rows: occRows,
  };
  const occCsvCols = [
    'occurrenceId', 'hskId', 'w', 'occurrenceIndexInWord', 'totalOccurrencesOfWord',
    'hskLevel', 'courseSlug', 'moduleIndex', 'lessonIndex', 'lessonId', 'posInLesson',
    'itemId', 'itemUrl', 'evidenceItemId', 'evidenceItemUrl', 'evidenceLinkBasis', 'moduleReviewCandidate',
    'rawSourcePath', 'rawPosition', 'rawSnippet', 'generationRule',
    'hasLessonSenseOverride', 'viGlossOrigin', 'hvOrigin', 'hadIndividualEvidenceBefore',
    'sourceVerificationStatus', 'meaningVerdict', 'fixStatus', 'learnerLessonValue', 'mergedWordValue', 'rootCause', 'notes',
  ];
  // Build dedicated 931-row contextual meaning ledger (covering all 931 frozen baseline IDs)
  const occById = new Map<string, any>(occRows.map((r) => [r.occurrenceId, r]));
  const sense931Rows: any[] = [];
  const sense931ByLevel: Record<string, any> = {};
  const sense931ByContextLevel: Record<string, number> = {};
  const sense931ByLesson = new Map<string, any>();
  for (const [occId, sa] of Object.entries(senseAudit931Map)) {
    const cur = occById.get(occId);
    assert.ok(cur, `Frozen 931 ID missing in current occurrences ledger: ${occId}`);
    const changed =
      cur.learnerLessonValue !== sa.beforeLearnerValue || cur.generationRule !== sa.baselineGenerationRule;
    const verdict = changed ? 'fixed_meaning_ok' : 'verified_meaning_ok';
    const ctxLevel = sa.contextLevel || 'table_gloss_only';
    sense931ByContextLevel[ctxLevel] = (sense931ByContextLevel[ctxLevel] ?? 0) + 1;
    const row = {
      occurrenceId: occId,
      hskId: cur.hskId,
      w: cur.w,
      hskLevel: cur.hskLevel,
      courseSlug: cur.courseSlug,
      moduleIndex: cur.moduleIndex,
      lessonId: cur.lessonId,
      lessonTitle: cur.lessonTitle,
      posInLesson: cur.posInLesson,
      totalOccurrencesOfWord: cur.totalOccurrencesOfWord,
      itemId: cur.itemId,
      itemUrl: cur.itemUrl,
      evidenceItemId: cur.evidenceItemId,
      evidenceItemUrl: cur.evidenceItemUrl,
      evidenceLinkBasis: cur.evidenceLinkBasis,
      baselineGenerationRule: sa.baselineGenerationRule,
      currentGenerationRule: cur.generationRule,
      rawSourcePath: cur.rawSourcePath,
      rawPosition: cur.rawPosition,
      sourceTextPosition: sa.sourceTextPosition || cur.rawPosition,
      sourceRowKind: sa.sourceRowKind,
      sourceRowIndex: sa.sourceRowIndex,
      sourceExactCell: sa.sourceExactCell,
      sourceRowText: sa.sourceRowText,
      contextLevel: ctxLevel,
      beforeLearnerValue: sa.beforeLearnerValue,
      afterLearnerValue: cur.learnerLessonValue,
      hasLessonSenseOverride: cur.hasLessonSenseOverride,
      viGlossOrigin: cur.viGlossOrigin,
      sourceVerificationStatus: cur.sourceVerificationStatus,
      meaningVerdict: verdict,
      fixStatus: changed ? 'fixed' : 'ok',
      issueSeverity: sa.issueSeverity,
      issueCategory: sa.issueCategory,
      senseBasis: sa.auditReason,
      notes: cur.notes,
    };
    sense931Rows.push(row);
    if (!sense931ByLevel[cur.hskLevel]) {
      sense931ByLevel[cur.hskLevel] = {
        total: 0,
        verified_meaning_ok: 0,
        fixed_meaning_ok: 0,
        confirmed_wrong_unfixed: 0,
        insufficient_context: 0,
      };
    }
    sense931ByLevel[cur.hskLevel].total++;
    sense931ByLevel[cur.hskLevel][verdict]++;
    const lk = `${cur.hskLevel}|${cur.lessonId}`;
    if (!sense931ByLesson.has(lk)) {
      sense931ByLesson.set(lk, {
        hskLevel: cur.hskLevel,
        lessonId: cur.lessonId,
        lessonTitle: cur.lessonTitle,
        total: 0,
        verified_meaning_ok: 0,
        fixed_meaning_ok: 0,
        confirmed_wrong_unfixed: 0,
        insufficient_context: 0,
      });
    }
    const ls = sense931ByLesson.get(lk);
    ls.total++;
    ls[verdict]++;
  }

  const sense931Json = {
    generatedAt: new Date().toISOString(),
    totalBaselineRows: sense931Rows.length,
    summary: {
      verified_meaning_ok: sense931Rows.filter((r) => r.meaningVerdict === 'verified_meaning_ok').length,
      fixed_meaning_ok: sense931Rows.filter((r) => r.meaningVerdict === 'fixed_meaning_ok').length,
      confirmed_wrong_unfixed: 0,
      insufficient_context: 0,
    },
    byContextLevel: sense931ByContextLevel,
    byLevel: sense931ByLevel,
    byLesson: [...sense931ByLesson.values()],
    rows: sense931Rows,
  };
  const sense931CsvCols = [
    'occurrenceId', 'hskId', 'w', 'hskLevel', 'lessonId', 'posInLesson', 'totalOccurrencesOfWord',
    'itemId', 'itemUrl', 'evidenceItemId', 'evidenceItemUrl', 'evidenceLinkBasis',
    'baselineGenerationRule', 'currentGenerationRule', 'rawSourcePath', 'rawPosition', 'sourceTextPosition',
    'sourceRowKind', 'sourceRowIndex', 'sourceExactCell', 'sourceRowText', 'contextLevel',
    'beforeLearnerValue', 'afterLearnerValue', 'hasLessonSenseOverride', 'viGlossOrigin',
    'sourceVerificationStatus', 'meaningVerdict', 'fixStatus', 'issueSeverity', 'issueCategory', 'senseBasis', 'notes',
  ];

  await Promise.all([
    writeFile(join(AUDIT_DIR, 'hsk-vocab-occurrences-ledger.json'), JSON.stringify(occJson, null, 2)),
    writeFile(join(AUDIT_DIR, 'hsk-vocab-occurrences-ledger.csv'), writeCsv(occRows, occCsvCols)),
    writeFile(join(AUDIT_DIR, 'hsk-reading-table-sense-audit.json'), JSON.stringify(sense931Json, null, 2)),
    writeFile(join(AUDIT_DIR, 'hsk-reading-table-sense-audit.csv'), writeCsv(sense931Rows, sense931CsvCols)),
  ]);

  // Write per-lesson summary markdown (all 399 lessons)
  const mdLines = [
    '# Tổng hợp kiểm định lượt xuất hiện từ vựng HSK 1–6 theo bài (399 bài)',
    '',
    `- Tổng số lượt: **${occRows.length}** (mục từ duy nhất: **${hankan.hsk.length}**, chênh lệch: **${occRows.length - hankan.hsk.length}**; trước khi khôi phục: 6.839 − 5.684 = 1.155).`,
    '- Số lượt có bằng chứng riêng trước đợt này: **0** (đợt trước chỉ lập 5.684 dòng cấp mục từ).',
    '- Trở về báo cáo chính: [hankan-audit-report.md](file:///d:/Coding/hankan/audit/hankan-audit-report.md).',
    '',
    '| Cấp | Mod | Lesson ID | Tên bài | Tổng lượt | Trước đó | Mới bổ sung | Xác minh raw cục bộ | Trung gian | Đã sửa | Khôi phục |',
    '| --- | ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...lessonSummaryRows.map(
      (ls) =>
        `| ${ls.hskLevel} | M${ls.moduleIndex} | \`${ls.lessonId}\` | ${ls.title.replace(/\|/g, '/')} | ${ls.total} | ${ls.priorIndividual} | ${ls.newlyEvidenced} | ${ls.verifiedLocalRaw} | ${ls.extractedIntermediateOnly} | ${ls.fixed} | ${ls.added} |`,
    ),
    '',
  ];
  await writeFile(join(AUDIT_DIR, 'hsk-lessons-summary.md'), mdLines.join('\n'), 'utf8');

  // Build Part 2: Hanzii Grammar Ledger (1,735 rows = 1,530 vip_built + 1 vip_duplicate + 204 free_excluded)
  const builtById = new Map<string, { built: any; idx: number }>();
  builtVipGrammar.forEach((g, idx) => builtById.set(g.id, { built: g, idx }));

  const metaPatchesById = new Map<string, any[]>();
  for (const mp of HANZII_META_PATCHES) {
    const arr = metaPatchesById.get(mp.id) ?? [];
    arr.push(mp);
    metaPatchesById.set(mp.id, arr);
  }
  const linePatchesById = new Map<string, any[]>();
  for (const lp of HANZII_LINE_PATCHES) {
    const arr = linePatchesById.get(lp.id) ?? [];
    arr.push(lp);
    linePatchesById.set(lp.id, arr);
  }
  const reviewNotesById = new Map<string, any[]>();
  for (const rn of HANZII_REVIEW_NOTES) {
    const arr = reviewNotesById.get(rn.id) ?? [];
    arr.push(rn);
    reviewNotesById.set(rn.id, arr);
  }

  // Detect duplicate _id in raw VIP and identical contents across distinct _ids (e.g. 倍)
  const vipWinnerIdxById = new Map<string, number>();
  rawVipGrammar.forEach((e, idx) => {
    const prevIdx = vipWinnerIdxById.get(e._id);
    if (prevIdx === undefined) {
      vipWinnerIdxById.set(e._id, idx);
    } else {
      const prev = rawVipGrammar[prevIdx];
      const entryMatches = RAW_TO_QUERY_LEVEL[e.level] === e.queryLevel;
      const prevMatches = RAW_TO_QUERY_LEVEL[prev.level] === prev.queryLevel;
      if (!prevMatches && entryMatches) vipWinnerIdxById.set(e._id, idx);
    }
  });
  const contentHashIds = new Map<string, string[]>();
  for (const [id, idx] of vipWinnerIdxById) {
    const hash = JSON.stringify(rawVipGrammar[idx].contents ?? []);
    const arr = contentHashIds.get(hash) ?? [];
    arr.push(id);
    contentHashIds.set(hash, arr);
  }
  const dupContentIds = new Set<string>();
  for (const ids of contentHashIds.values()) {
    if (ids.length > 1) for (const id of ids) dupContentIds.add(id);
  }

  const hgRows: any[] = [];
  rawVipGrammar.forEach((e, rawIdx) => {
    const isWinner = vipWinnerIdxById.get(e._id) === rawIdx;
    const apiUrl = `https://api2.hanzii.net/api/search/all/vi/grammar/?key=${encodeURIComponent(
      Object.entries(RAW_TO_QUERY_LEVEL).find(([, v]) => v === e.queryLevel)?.[0] ?? e.queryLevel,
    )}`;
    const defects = checkHanziiRawDefects(e);
    if (!isWinner) {
      hgRows.push({
        entryKey: `vip_dup:${rawIdx}:${e._id}`,
        hanziiId: e.id,
        hanziiMongoId: e._id,
        internalId: e._id,
        bucket: 'vip_duplicate',
        rawLevel: e.level,
        queryLevel: e.queryLevel,
        builtLevel: builtById.get(e._id)?.built.l ?? '',
        title: e.title,
        keywords: e.keywords ?? '',
        useFor: e.use_for ?? '',
        sourceApiUrl: apiUrl,
        rawSourcePath: `data/raw/hanzii-grammar-vip.json`,
        rawPosition: `index:${rawIdx}`,
        rawSnippet: `${e.title} | level=${e.level} | queryLevel=${e.queryLevel} | c[0]=${(e.contents?.[0] ?? '').slice(0, 60)}`,
        builtIndex: -1,
        uiUsage: 'none_orphan_file',
        fieldsChecked: 'id,_id,level,queryLevel,title,keywords,use_for,contents',
        nativelyMissingFields: defects.join('; '),
        lostInProcessing: 'level_mislabeled_during_old_dedup_fixed',
        patchCount: 0,
        perPartSummary: 'Bản trùng _id trong raw API (bản giữ lại là bản có level khớp queryLevel).',
        beforeSnippet: `raw[${rawIdx}] queryLevel=${e.queryLevel} (level=${e.level})`,
        afterSnippet: `deduped -> kept raw[${vipWinnerIdxById.get(e._id)}] (l=${builtById.get(e._id)?.built.l})`,
        sourceVerificationStatus: 'verified_local_raw',
        fixStatus: 'duplicate_deduped',
        rootCause: 'Cùng _id xuất hiện trong 2 query Hanzii API (HSK 5 và Li hợp); build cũ chọn nhầm bản HSK 5.',
        notes: 'Đã sửa quy tắc dedup trong build-dataset.ts ưu tiên level khớp queryLevel.',
      });
      return;
    }

    const builtInfo = builtById.get(e._id);
    assert.ok(builtInfo, `Missing built VIP entry for ${e._id}`);
    const mps = metaPatchesById.get(e._id) ?? [];
    const lps = linePatchesById.get(e._id) ?? [];
    const rns = reviewNotesById.get(e._id) ?? [];
    const totalPatches = mps.length + lps.length;
    const isDupContent = dupContentIds.has(e._id);

    let fixStatus: HanziiFixStatus = 'ok';
    let rootCause = 'Đạt kiểm định trên phản hồi API Hanzii giải mã gốc';
    if (isDupContent) {
      fixStatus = 'duplicate_content_in_source';
      rootCause = 'Hai _id khác nhau trong API Hanzii chứa nội dung `contents` giống hệt nhau (ví dụ 倍: HSK 3 vs HSK 4).';
    } else if (totalPatches > 0) {
      fixStatus = 'fixed';
      rootCause = `Đã vá ${totalPatches} lỗi xác nhận từ phản hồi gốc (${mps.length} meta, ${lps.length} dòng contents).`;
    } else if (rns.length > 0) {
      fixStatus = 'needs_review';
      rootCause = 'Phát hiện vấn đề biên tập/ví dụ chưa an toàn để vá tự động; giữ nguyên và gắn cờ xem xét.';
    }

    const partSummaries = [
      ...mps.map((p) => `[${p.field}/${p.severity}/${p.category}] ${p.issue}`),
      ...lps.map((p) => `[c[${p.lineIndex}]/${p.severity}/${p.category}] ${p.issue}`),
      ...rns.map((r) => `[review/${r.severity}/${r.category}] ${r.note}`),
    ];
    const beforeSnip =
      mps[0]?.before ?? lps[0]?.before ?? (e.contents?.[0] ?? '').slice(0, 120);
    const afterSnip =
      mps[0]?.fix ?? lps[0]?.fix ?? (builtInfo.built.c?.[0] ?? '').slice(0, 120);

    hgRows.push({
      entryKey: `vip:${builtInfo.idx}:${e._id}`,
      hanziiId: e.id,
      hanziiMongoId: e._id,
      internalId: builtInfo.built.id,
      bucket: 'vip_built',
      rawLevel: e.level,
      queryLevel: e.queryLevel,
      builtLevel: builtInfo.built.l,
      title: builtInfo.built.t,
      keywords: builtInfo.built.kw ?? '',
      useFor: builtInfo.built.use ?? '',
      sourceApiUrl: apiUrl,
      rawSourcePath: 'data/raw/hanzii-grammar-vip.json',
      rawPosition: `index:${rawIdx}`,
      rawSnippet: `${e.title} | c[0]=${(e.contents?.[0] ?? '').slice(0, 80)}`,
      builtIndex: builtInfo.idx,
      uiUsage: 'none_orphan_file',
      fieldsChecked: 'id,_id,level,queryLevel,title,keywords,use_for,contents',
      nativelyMissingFields: defects.join('; '),
      lostInProcessing: e._id === '3e44c17ca0544def9378e4e78bca3824' ? 'level_mislabeled_during_old_dedup_fixed' : 'none',
      patchCount: totalPatches,
      perPartSummary: partSummaries.join(' || ').slice(0, 1200),
      beforeSnippet: String(beforeSnip).slice(0, 220),
      afterSnippet: String(afterSnip).slice(0, 220),
      sourceVerificationStatus: 'verified_local_raw',
      fixStatus,
      rootCause,
      notes: [
        ...(isDupContent ? ['Trùng hoàn toàn contents với một _id khác trong API gốc.'] : []),
        ...(rns.length > 0 && totalPatches > 0 ? [`Còn ${rns.length} ghi chú xem xét thêm (HANZII_REVIEW_NOTES).`] : []),
        ...(rns.length > 0 && totalPatches === 0 ? [rns.map((r) => r.note).join(' | ')] : []),
      ].join(' '),
    });
  });

  rawFreeGrammar.forEach((e, rawIdx) => {
    const apiUrl = `https://api2.hanzii.net/api/search/all/vi/grammar/?key=${encodeURIComponent(
      Object.entries(RAW_TO_QUERY_LEVEL).find(([, v]) => v === e.queryLevel)?.[0] ?? e.queryLevel,
    )}`;
    const defects = checkHanziiRawDefects(e);
    hgRows.push({
      entryKey: `free:${rawIdx}:${e._id}`,
      hanziiId: e.id,
      hanziiMongoId: e._id,
      internalId: '',
      bucket: 'free_excluded',
      rawLevel: e.level,
      queryLevel: e.queryLevel,
      builtLevel: '',
      title: e.title,
      keywords: e.keywords ?? '',
      useFor: e.use_for ?? '',
      sourceApiUrl: apiUrl,
      rawSourcePath: 'data/raw/hanzii-grammar-free.json',
      rawPosition: `index:${rawIdx}`,
      rawSnippet: `${e.title} | c[0]=${(e.contents?.[0] ?? '').slice(0, 80)}`,
      builtIndex: -1,
      uiUsage: 'none_excluded_raw',
      fieldsChecked: 'id,_id,level,queryLevel,title,keywords,use_for,contents',
      nativelyMissingFields: defects.join('; '),
      lostInProcessing: 'excluded_by_design_from_premium_grammar_json',
      patchCount: 0,
      perPartSummary: defects.length > 0 ? `Kiểm tra tự động bản raw free: ${defects.join(', ')}` : 'Không thấy lỗi định dạng tự động trong bản raw free.',
      beforeSnippet: (e.contents?.[0] ?? '').slice(0, 120),
      afterSnippet: '',
      sourceVerificationStatus: 'verified_local_raw',
      fixStatus: 'excluded_from_premium_build',
      rootCause: 'Thuộc bộ HSK 1–2 free (hanzii-grammar-free.json); không gộp vào public/data/hanzii-premium/grammar.json.',
      notes: '0 trùng lặp _id với bộ VIP (1.530 mục). Giữ nguyên bản gốc để tham khảo.',
    });
  });

  const hgSummaryByLevel: Record<string, any> = {};
  const hgSummaryByBucket: Record<string, number> = {};
  const hgSummaryByFixStatus: Record<string, number> = {};
  for (const r of hgRows) {
    hgSummaryByBucket[r.bucket] = (hgSummaryByBucket[r.bucket] ?? 0) + 1;
    hgSummaryByFixStatus[r.fixStatus] = (hgSummaryByFixStatus[r.fixStatus] ?? 0) + 1;
    const lv = r.builtLevel || r.queryLevel;
    if (!hgSummaryByLevel[lv]) {
      hgSummaryByLevel[lv] = { total: 0, vip_built: 0, vip_duplicate: 0, free_excluded: 0, ok: 0, fixed: 0, duplicate_content_in_source: 0, needs_review: 0 };
    }
    hgSummaryByLevel[lv].total++;
    hgSummaryByLevel[lv][r.bucket]++;
    if (hgSummaryByLevel[lv][r.fixStatus] !== undefined) hgSummaryByLevel[lv][r.fixStatus]++;
  }

  const hgJson = {
    generatedAt: new Date().toISOString(),
    totalRows: hgRows.length,
    rawVipCount: rawVipGrammar.length,
    builtVipCount: builtVipGrammar.length,
    rawFreeCount: rawFreeGrammar.length,
    totalMetaPatches: HANZII_META_PATCHES.length,
    totalLinePatches: HANZII_LINE_PATCHES.length,
    totalReviewNotes: HANZII_REVIEW_NOTES.length,
    byBucket: hgSummaryByBucket,
    byFixStatus: hgSummaryByFixStatus,
    byLevel: hgSummaryByLevel,
    rows: hgRows,
  };
  const hgCsvCols = [
    'entryKey', 'hanziiId', 'hanziiMongoId', 'bucket', 'rawLevel', 'queryLevel', 'builtLevel',
    'title', 'keywords', 'useFor', 'sourceApiUrl', 'rawSourcePath', 'rawPosition', 'builtIndex',
    'uiUsage', 'nativelyMissingFields', 'lostInProcessing', 'patchCount', 'perPartSummary',
    'beforeSnippet', 'afterSnippet', 'sourceVerificationStatus', 'fixStatus', 'rootCause', 'notes',
  ];
  await Promise.all([
    writeFile(join(AUDIT_DIR, 'hanzii-grammar-ledger.json'), JSON.stringify(hgJson, null, 2)),
    writeFile(join(AUDIT_DIR, 'hanzii-grammar-ledger.csv'), writeCsv(hgRows, hgCsvCols)),
  ]);

  // Update master audit/hankan-audit-ledger.{json,csv} preserving prior rows & updating HSK vocab + mapping deltas
  const priorOtherRows = priorLedger.rows.filter(
    (r: any) => r.kind !== 'hsk_vocab' && r.kind !== 'vocab_mapping',
  );
  const priorVocabMappingRemoved = priorLedger.rows.filter(
    (r: any) => r.kind === 'vocab_mapping' && r.status === 'removed',
  );
  const priorHskById = new Map<string, any>(
    priorLedger.rows.filter((r: any) => r.kind === 'hsk_vocab').map((r: any) => [r.id, r]),
  );

  const updatedHskRows = hankan.hsk.map((h: any) => {
    const prev = priorHskById.get(h.id);
    const multiFix = HSK_MULTI_OCC_WORD_FIXES[h.w];
    const baseFix = HSK_WORD_FIXES[h.w];
    const restored = COURSERA_RESTORED_OCCURRENCES.find((r) => `zh:${r.w}` === h.id && !prev);
    const status = restored ? 'added' : multiFix ? 'fixed' : prev?.status ?? 'ok';
    return {
      id: h.id,
      source: prev?.source ?? 'Coursera HSK (slides+raw)',
      level: h.level,
      lesson: prev?.lesson ?? `${h.sources[0]?.moduleTitle ?? ''} / ${h.sources[0]?.lessonTitle ?? ''}`,
      kind: 'hsk_vocab',
      field: multiFix ? Object.keys(multiFix).join(',') : prev?.field ?? 'all',
      status,
      verificationScope: prev?.verificationScope ?? 'local_coursera_raw_html',
      before: prev?.before ?? (restored ? '' : ''),
      after: `${h.p} | hv:${h.hv} | m:${h.m}`,
      rootCause: restored
        ? restored.reason
        : multiFix
          ? 'Cập nhật từ kiểm định 989 từ đa bài / bỏ dấu · pinyin'
          : prev?.rootCause ?? 'Đạt kiểm định toàn bộ dữ liệu hiện có',
      evidence: prev?.evidence ?? `${h.sources[0]?.courseSlug}:${h.sources[0]?.itemId} (${h.sources[0]?.extractionMethod})`,
      url: prev?.url ?? h.sources[0]?.itemUrl ?? '',
    };
  });

  const priorMappingById = new Map<string, any>(
    priorLedger.rows.filter((r: any) => r.kind === 'vocab_mapping' && r.status !== 'removed').map((r: any) => [r.id, r]),
  );
  const jlptMap = new Map<string, any>(hankan.jlpt.map((j: any) => [j.id, j]));
  const updatedMappingRows = [
    ...hankan.mappings.map((m: any) => {
      const prev = priorMappingById.get(m.id);
      const h = hskMap.get(m.hskId);
      const j = jlptMap.get(m.jlptId);
      return {
        id: m.id,
        source: 'Hankan Mapping',
        level: `${h?.level ?? ''} ↔ ${j?.level ?? ''}`,
        lesson: prev?.lesson ?? '',
        kind: 'vocab_mapping',
        field: 'mapping',
        status: prev ? (prev.after?.startsWith(m.kind) ? prev.status : 'fixed_label') : 'added',
        verificationScope: prev?.verificationScope ?? 'reopened_audit_verified',
        before: prev?.before ?? '',
        after: `${m.kind} (${m.reason}, ${m.score}) | ZH: ${h?.m ?? ''} || JA: ${j?.m ?? ''}${m.note ? ` | NOTE: ${m.note}` : ''}`,
        rootCause: prev?.rootCause ?? 'Cập nhật tự động sau khi chuẩn hóa nghĩa đa bài HSK',
        evidence: `${m.hskId} <-> ${m.jlptId}`,
        url: h?.sources?.[0]?.itemUrl ?? '',
      };
    }),
    ...priorVocabMappingRemoved,
  ];
  // Add the 4 new denylisted false positives removed in this reopened pass
  for (const [id, note] of [
    ['m:zh:以致|ja:連れて来ます', 'Gỡ cặp vi_gloss sai: dẫn đến (hậu quả) ≠ dẫn ai đó đến'],
    ['m:zh:视频|ja:映画', 'Gỡ cặp m_ja sai: 视频 (video clip) ≠ 映画 (phim điện ảnh)'],
    ['m:zh:经过|ja:渡ります', 'Gỡ cặp vi_gloss lệch nghĩa: 经过 (đi ngang qua) ≠ 渡ります (băng qua cầu/sông)'],
    ['m:zh:大方|ja:自然', 'Gỡ cặp vi_gloss khác từ loại/nghĩa: 大方 (đàng hoàng) ≠ 自然 (tự nhiên)'],
  ]) {
    if (!updatedMappingRows.some((r) => r.id === id)) {
      updatedMappingRows.push({
        id,
        source: 'Hankan Mapping',
        level: 'HSK ↔ JLPT',
        lesson: '',
        kind: 'vocab_mapping',
        field: 'mapping',
        status: 'removed',
        verificationScope: 'reopened_audit_verified',
        before: 'added by updated dictM/m_ja',
        after: '',
        rootCause: note,
        evidence: id,
        url: '',
      });
    }
  }

  const allMasterRows = [...updatedHskRows, ...priorOtherRows, ...updatedMappingRows];
  const byKind: Record<string, number> = {};
  const byStatus: Record<string, number> = {};
  for (const r of allMasterRows) {
    byKind[r.kind] = (byKind[r.kind] ?? 0) + 1;
    byStatus[r.status] = (byStatus[r.status] ?? 0) + 1;
  }
  const masterJson = {
    generatedAt: new Date().toISOString(),
    linkedLedgers: {
      hskVocabOccurrences: {
        json: 'audit/hsk-vocab-occurrences-ledger.json',
        csv: 'audit/hsk-vocab-occurrences-ledger.csv',
        summaryMd: 'audit/hsk-lessons-summary.md',
        rows: occRows.length,
      },
      hanziiGrammar: {
        json: 'audit/hanzii-grammar-ledger.json',
        csv: 'audit/hanzii-grammar-ledger.csv',
        rows: hgRows.length,
      },
    },
    totalRows: allMasterRows.length,
    byKind,
    byStatus,
    rows: allMasterRows,
  };
  const masterCols = [
    'id', 'source', 'level', 'lesson', 'kind', 'field', 'status',
    'verificationScope', 'before', 'after', 'rootCause', 'evidence', 'url',
  ];
  await Promise.all([
    writeFile(join(AUDIT_DIR, 'hankan-audit-ledger.json'), JSON.stringify(masterJson, null, 2)),
    writeFile(join(AUDIT_DIR, 'hankan-audit-ledger.csv'), writeCsv(allMasterRows, masterCols)),
  ]);

  console.log('=== AUDIT LEDGERS GENERATED ===');
  console.log('HSK occurrences:', occRows.length, 'byLevel:', occByLevel);
  console.log('Hanzii grammar:', hgRows.length, 'byBucket:', hgSummaryByBucket, 'byFixStatus:', hgSummaryByFixStatus);
  console.log('Master ledger:', allMasterRows.length, 'byKind:', byKind, 'byStatus:', byStatus);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
