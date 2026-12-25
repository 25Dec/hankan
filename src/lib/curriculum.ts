import type {
  CurriculumDataset,
  CurriculumLesson,
  CurriculumStage,
  CurriculumVocabItem,
  GrammarEntry,
  HskGrammarEntry,
  HskWord,
  JlptWord,
  VocabMapping,
} from '../types/vocab';
import type { LessonProgressRecord, SrsRecord } from './db';
import { getLocalDateKey, isMastered, unmappedSrsId } from './srs.ts';

export interface LessonStats {
  totalVocab: number;
  mappedVocab: number;
  unmappedVocab: number;
  inSrsCount: number;
  masteredCount: number;
  masteredPct: number;
  completed: boolean;
  progress?: LessonProgressRecord;
}

export interface StageStats {
  totalLessons: number;
  completedLessons: number;
  totalVocab: number;
  mappedVocab: number;
  unmappedVocab: number;
  inSrsCount: number;
  masteredCount: number;
  masteredPct: number;
}

export interface CurriculumModuleGroup {
  key: string;
  courseSlug: string;
  moduleIndex: number;
  partLabel?: string;
  title: string;
  lessons: CurriculumLesson[];
  slideCount: number;
  vocabCount: number;
  grammarCount: number;
}

/** Strip redundant leading "Lesson N" / "第N课" prefixes and tidy spacing. */
export function stripLessonPrefix(title: string): string {
  return title
    .replace(/^Lesson\s+\d+\s*/i, '')
    .replace(/^第[一二三四五六七八九十\d]+课\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Tidy raw Coursera module titles (e.g. "Week1 Hobbies" -> "Week 1 Hobbies"). */
export function normalizeModuleTitle(title: string, moduleIndex: number): string {
  return (title || `Module ${moduleIndex}`)
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/^Week(\d+)\s*/i, 'Week $1 ')
    .replace(/\.+$/, '');
}

/** Shorten verbose YouTube video titles for compact dictionary citations. */
export function compactVideoLabel(title: string, minnaLesson?: number): string {
  if (minnaLesson) return `Minna Bài ${minnaLesson}`;
  const first = title.split(/[|｜–—]/)[0]?.trim() || title;
  return first.length > 42 ? `${first.slice(0, 41)}…` : first;
}

/** Group lessons of an HSK stage into normalized modules (merges duplicate whitespace titles). */
export function groupStageByModules(stage: CurriculumStage): CurriculumModuleGroup[] {
  const multiPart = stage.courseSlugs.length > 1;
  const partIndexBySlug = new Map(stage.courseSlugs.map((slug, idx) => [slug, idx + 1]));
  const map = new Map<string, CurriculumModuleGroup>();

  for (const lesson of stage.lessons) {
    const slug = lesson.source.courseSlug;
    const modIdx = lesson.source.moduleIndex;
    const key = `${slug}::${modIdx}`;
    let group = map.get(key);
    if (!group) {
      const partNum = partIndexBySlug.get(slug);
      group = {
        key,
        courseSlug: slug,
        moduleIndex: modIdx,
        ...(multiPart && partNum ? { partLabel: `Phần ${partNum}` } : {}),
        title: normalizeModuleTitle(lesson.source.moduleTitle, modIdx),
        lessons: [],
        slideCount: 0,
        vocabCount: 0,
        grammarCount: 0,
      };
      map.set(key, group);
    }
    group.lessons.push(lesson);
    if (lesson.extractedFromSlides) group.slideCount++;
    group.vocabCount += lesson.vocabItems.length;
    group.grammarCount += lesson.grammarItems.length;
  }

  return [...map.values()];
}

export interface QuizQuestion {
  id: string;
  kind: 'meaning' | 'zh_to_ja' | 'false_friend' | 'hsk_meaning' | 'pinyin_to_hanzi';
  promptLabel: string;
  promptMain: string;
  promptSub?: string;
  speakText?: string;
  speakLang?: 'zh-CN' | 'ja-JP';
  options: Array<{ id: string; label: string; sub?: string }>;
  correctId: string;
  explanation: string;
}

export function getVocabItemSrsKeys(item: CurriculumVocabItem): string[] {
  return item.mappingIds.length > 0 ? item.mappingIds : [unmappedSrsId(item.hskId)];
}

export function computeLessonStats(
  lesson: CurriculumLesson,
  srsMap: Map<string, SrsRecord>,
  progressMap: Map<string, LessonProgressRecord>,
): LessonStats {
  let mappedVocab = 0;
  let unmappedVocab = 0;
  let inSrsCount = 0;
  let masteredCount = 0;

  for (const item of lesson.vocabItems) {
    if (item.mappingStatus === 'mapped' && item.mappingIds.length > 0) mappedVocab++;
    else unmappedVocab++;

    const recs = getVocabItemSrsKeys(item)
      .map((k) => srsMap.get(k))
      .filter((r): r is SrsRecord => Boolean(r));
    if (recs.length > 0) {
      inSrsCount++;
      if (recs.some((r) => isMastered(r))) masteredCount++;
    }
  }

  const totalVocab = lesson.vocabItems.length;
  const progress = progressMap.get(lesson.id);
  return {
    totalVocab,
    mappedVocab,
    unmappedVocab,
    inSrsCount,
    masteredCount,
    masteredPct: totalVocab > 0 ? Math.round((masteredCount / totalVocab) * 100) : 0,
    completed: Boolean(progress),
    progress,
  };
}

export function computeStageStats(
  stage: CurriculumStage,
  srsMap: Map<string, SrsRecord>,
  progressMap: Map<string, LessonProgressRecord>,
): StageStats {
  let completedLessons = 0;
  let totalVocab = 0;
  let mappedVocab = 0;
  let unmappedVocab = 0;
  let inSrsCount = 0;
  let masteredCount = 0;

  for (const lesson of stage.lessons) {
    const st = computeLessonStats(lesson, srsMap, progressMap);
    if (st.completed) completedLessons++;
    totalVocab += st.totalVocab;
    mappedVocab += st.mappedVocab;
    unmappedVocab += st.unmappedVocab;
    inSrsCount += st.inSrsCount;
    masteredCount += st.masteredCount;
  }

  return {
    totalLessons: stage.lessons.length,
    completedLessons,
    totalVocab,
    mappedVocab,
    unmappedVocab,
    inSrsCount,
    masteredCount,
    masteredPct: totalVocab > 0 ? Math.round((masteredCount / totalVocab) * 100) : 0,
  };
}

export function countLessonsCompletedToday(
  progressList: LessonProgressRecord[],
  nowMs = Date.now(),
): number {
  const today = getLocalDateKey(nowMs);
  let count = 0;
  for (const p of progressList) {
    if (getLocalDateKey(p.completedAt) === today) count++;
  }
  return count;
}

export function pickNextLesson(
  curriculum: CurriculumDataset,
  progressMap: Map<string, LessonProgressRecord>,
): CurriculumLesson | null {
  for (const stage of curriculum.stages) {
    const nextAny = stage.lessons.find((l) => !progressMap.has(l.id));
    if (nextAny) return nextAny;
  }
  return curriculum.stages[0]?.lessons[0] ?? null;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let s = hashSeed(seedStr) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function shortMeaning(m: string): string {
  const parts = m
    .split(/[;；\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return (parts.slice(0, 2).join('; ') || m).slice(0, 90);
}

export function generateLessonQuiz(
  lesson: CurriculumLesson,
  hskMap: Map<string, HskWord>,
  jlptMap: Map<string, JlptWord>,
  mappingMap: Map<string, VocabMapping>,
  fallbackMappings: VocabMapping[] = [],
  seedSalt = '',
): QuizQuestion[] {
  if (lesson.vocabItems.length === 0) return [];

  type MappedItem = { kind: 'mapped'; h: HskWord; m: VocabMapping; j: JlptWord };
  type UnmappedItem = { kind: 'unmapped'; h: HskWord };
  type QuizEntry = MappedItem | UnmappedItem;

  const entries: QuizEntry[] = [];
  for (const item of lesson.vocabItems) {
    const h = hskMap.get(item.hskId);
    if (!h) continue;
    let mappedPair: MappedItem | null = null;
    for (const mid of item.mappingIds) {
      const m = mappingMap.get(mid);
      const j = m ? jlptMap.get(m.jlptId) : undefined;
      if (m && j) {
        mappedPair = { kind: 'mapped', h, m, j };
        break;
      }
    }
    entries.push(mappedPair ?? { kind: 'unmapped', h });
  }

  if (entries.length === 0) return [];

  const jlptDistractorPool: Array<{ m: VocabMapping; h: HskWord; j: JlptWord }> = [];
  const seenMapIds = new Set<string>();
  for (const e of entries) {
    if (e.kind === 'mapped' && !seenMapIds.has(e.m.id)) {
      jlptDistractorPool.push({ m: e.m, h: e.h, j: e.j });
      seenMapIds.add(e.m.id);
    }
  }
  for (const m of fallbackMappings) {
    if (jlptDistractorPool.length >= 16) break;
    if (seenMapIds.has(m.id)) continue;
    const h = hskMap.get(m.hskId);
    const j = jlptMap.get(m.jlptId);
    if (h && j) {
      jlptDistractorPool.push({ m, h, j });
      seenMapIds.add(m.id);
    }
  }

  const hskDistractorPool: HskWord[] = [];
  const seenHskIds = new Set<string>();
  for (const e of entries) {
    if (!seenHskIds.has(e.h.id)) {
      hskDistractorPool.push(e.h);
      seenHskIds.add(e.h.id);
    }
  }
  for (const h of hskMap.values()) {
    if (hskDistractorPool.length >= 24) break;
    if (seenHskIds.has(h.id)) continue;
    if (h.level === lesson.hskLevel || hskDistractorPool.length < 8) {
      hskDistractorPool.push(h);
      seenHskIds.add(h.id);
    }
  }
  if (hskDistractorPool.length < 6) {
    for (const h of hskMap.values()) {
      if (hskDistractorPool.length >= 12) break;
      if (!seenHskIds.has(h.id)) {
        hskDistractorPool.push(h);
        seenHskIds.add(h.id);
      }
    }
  }

  const targetCount = Math.min(8, entries.length);
  const selected = seededShuffle(entries, `${lesson.id}:${seedSalt}`).slice(0, targetCount);

  return selected.map((entry, idx) => {
    const qSeed = `${lesson.id}:${entry.h.id}:${idx}:${seedSalt}`;

    if (entry.kind === 'mapped') {
      const { m, h, j } = entry;
      if (m.kind === 'false_friend') {
        const correctLabel = shortMeaning(j.m);
        const zhTrapLabel = shortMeaning(h.m);
        const opts: Array<{ id: string; label: string; sub?: string }> = [
          { id: m.id, label: correctLabel },
        ];
        const usedLabels = new Set([correctLabel.toLowerCase()]);
        if (zhTrapLabel && !usedLabels.has(zhTrapLabel.toLowerCase())) {
          opts.push({ id: `${m.id}:trap`, label: zhTrapLabel });
          usedLabels.add(zhTrapLabel.toLowerCase());
        }
        for (const d of seededShuffle(jlptDistractorPool, `${qSeed}:d`)) {
          if (opts.length >= 4) break;
          const lbl = shortMeaning(d.j.m);
          if (!lbl || usedLabels.has(lbl.toLowerCase())) continue;
          opts.push({ id: d.m.id, label: lbl });
          usedLabels.add(lbl.toLowerCase());
        }
        return {
          id: `q:${idx}:${m.id}`,
          kind: 'false_friend',
          promptLabel: 'Bẫy chữ — Chọn nghĩa TIẾNG NHẬT đúng',
          promptMain: j.w,
          promptSub: j.r,
          speakText: j.w,
          speakLang: 'ja-JP',
          options: seededShuffle(opts, `${qSeed}:opt`),
          correctId: m.id,
          explanation: `Tiếng Nhật ${j.w} (${j.r}) = ${j.m} — khác với tiếng Trung ${h.w} (${h.p}) = ${h.m}.`,
        };
      }

      if (idx % 2 === 1) {
        const opts: Array<{ id: string; label: string; sub?: string }> = [
          { id: m.id, label: j.w, sub: j.r },
        ];
        const usedJa = new Set([j.w]);
        for (const d of seededShuffle(jlptDistractorPool, `${qSeed}:d`)) {
          if (opts.length >= 4) break;
          if (usedJa.has(d.j.w)) continue;
          opts.push({ id: d.m.id, label: d.j.w, sub: d.j.r });
          usedJa.add(d.j.w);
        }
        return {
          id: `q:${idx}:${m.id}`,
          kind: 'zh_to_ja',
          promptLabel: 'Bắc cầu Trung → Nhật: Chọn từ JLPT tương ứng',
          promptMain: h.w,
          promptSub: `${h.p} · ${shortMeaning(h.m)}`,
          speakText: h.w,
          speakLang: 'zh-CN',
          options: seededShuffle(opts, `${qSeed}:opt`),
          correctId: m.id,
          explanation: `${h.w} (${h.p}) ↔ ${j.w} (${j.r}): ${shortMeaning(j.m)}.`,
        };
      }

      const correctLabel = shortMeaning(h.m || j.m);
      const opts: Array<{ id: string; label: string; sub?: string }> = [
        { id: m.id, label: correctLabel },
      ];
      const usedLabels = new Set([correctLabel.toLowerCase()]);
      for (const d of seededShuffle(jlptDistractorPool, `${qSeed}:d`)) {
        if (opts.length >= 4) break;
        const lbl = shortMeaning(d.h.m || d.j.m);
        if (!lbl || usedLabels.has(lbl.toLowerCase())) continue;
        opts.push({ id: d.m.id, label: lbl });
        usedLabels.add(lbl.toLowerCase());
      }
      return {
        id: `q:${idx}:${m.id}`,
        kind: 'meaning',
        promptLabel: 'Chọn nghĩa tiếng Việt của cặp từ song song',
        promptMain: `${h.w}  ↔  ${j.w}`,
        promptSub: `${h.p} · ${j.r}`,
        speakText: h.w,
        speakLang: 'zh-CN',
        options: seededShuffle(opts, `${qSeed}:opt`),
        correctId: m.id,
        explanation: `Trung: ${h.w} (${h.p}) = ${h.m} | Nhật: ${j.w} (${j.r}) = ${j.m}.`,
      };
    }

    const h = entry.h;
    if (idx % 2 === 1) {
      const opts: Array<{ id: string; label: string; sub?: string }> = [
        { id: h.id, label: h.w },
      ];
      const usedHanzi = new Set([h.w]);
      for (const d of seededShuffle(hskDistractorPool, `${qSeed}:d`)) {
        if (opts.length >= 4) break;
        if (usedHanzi.has(d.w)) continue;
        opts.push({ id: d.id, label: d.w });
        usedHanzi.add(d.w);
      }
      return {
        id: `q:${idx}:${h.id}`,
        kind: 'pinyin_to_hanzi',
        promptLabel: `${h.level} — Chọn chữ Hán khớp với Pinyin & nghĩa`,
        promptMain: h.p,
        promptSub: shortMeaning(h.m),
        speakText: h.w,
        speakLang: 'zh-CN',
        options: seededShuffle(opts, `${qSeed}:opt`),
        correctId: h.id,
        explanation: `${h.w} (${h.p}) = ${h.m}.`,
      };
    }

    const correctLabel = shortMeaning(h.m);
    const opts: Array<{ id: string; label: string; sub?: string }> = [
      { id: h.id, label: correctLabel },
    ];
    const usedLabels = new Set([correctLabel.toLowerCase()]);
    for (const d of seededShuffle(hskDistractorPool, `${qSeed}:d`)) {
      if (opts.length >= 4) break;
      const lbl = shortMeaning(d.m);
      if (!lbl || usedLabels.has(lbl.toLowerCase())) continue;
      opts.push({ id: d.id, label: lbl });
      usedLabels.add(lbl.toLowerCase());
    }
    return {
      id: `q:${idx}:${h.id}`,
      kind: 'hsk_meaning',
      promptLabel: `${h.level} — Chọn nghĩa tiếng Việt đúng`,
      promptMain: h.w,
      promptSub: h.p,
      speakText: h.w,
      speakLang: 'zh-CN',
      options: seededShuffle(opts, `${qSeed}:opt`),
      correctId: h.id,
      explanation: `${h.w} (${h.p}) = ${h.m}.`,
    };
  });
}

// Drop dangling section headers (e.g. "Ví dụ:", "Cấu trúc:") at the end of collapsed HSK grammar previews
export function previewHskGrammarLines(lines: string[], limit = 3): string[] {
  const out = lines.slice(0, limit);
  while (out.length > 1 && /:\s*$/.test(out[out.length - 1])) {
    out.pop();
  }
  return out;
}

// Highlight genuine formula lines ("Cấu trúc: A + B"), not prose ("Cấu trúc dùng để...") or empty labels ("Cấu trúc:")
export function isHskStructureLine(line: string): boolean {
  return /^Cấu trúc\s*:\s*\S/i.test(line);
}

export interface GrammarBundle {
  jlptList: GrammarEntry[];
  jlptById: Map<string, GrammarEntry>;
  hskList: HskGrammarEntry[];
  hskById: Map<string, HskGrammarEntry>;
}

let grammarBundleCache: Promise<GrammarBundle> | null = null;

export function loadGrammarBundle(): Promise<GrammarBundle> {
  if (!grammarBundleCache) {
    grammarBundleCache = Promise.all([
      fetch('/data/grammar.json').then((r) => {
        if (!r.ok) throw new Error(`Không tải được ngữ pháp JLPT (HTTP ${r.status})`);
        return r.json() as Promise<GrammarEntry[]>;
      }),
      fetch('/data/hsk-grammar.json').then((r) => {
        if (!r.ok) throw new Error(`Không tải được ngữ pháp HSK (HTTP ${r.status})`);
        return r.json() as Promise<HskGrammarEntry[]>;
      }),
    ])
      .then(([jlptList, hskList]) => ({
        jlptList,
        jlptById: new Map(jlptList.map((g) => [g.id, g])),
        hskList,
        hskById: new Map(hskList.map((g) => [g.id, g])),
      }))
      .catch((err) => {
        grammarBundleCache = null;
        throw err;
      });
  }
  return grammarBundleCache;
}
