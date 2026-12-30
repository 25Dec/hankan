import type {
  CurriculumDataset,
  CurriculumLesson,
  CurriculumStage,
  CurriculumStageId,
  JlptPathAnchor,
  KanjiAtlasDataset,
  MinnaJlptLevel,
  N3PathAnchor,
  N3VocabCourseDataset,
  N3VocabPathAnchor,
  N5CourseDataset,
} from '../types/vocab';
import type { LessonProgressRecord } from './db';
import { groupStageByModules, stripLessonPrefix } from './curriculum.ts';

export type PathNodeKind = 'hsk' | 'jlpt_vocab' | 'jlpt_grammar' | 'jlpt_n3_vocab' | 'jlpt_n3_grammar';

export interface PathNode {
  id: string;
  kind: PathNodeKind;
  stageId: CurriculumStageId;
  unitKey: string;
  title: string;
  shortTitle: string;
  badge: string; // e.g. 'HSK 1' | 'N5' | 'N4' | 'N3'
  hskLesson?: CurriculumLesson;
  jlptStep?: {
    jlptLevel: MinnaJlptLevel;
    minnaLesson: number;
    step: 'vocab' | 'grammar';
    anchor: JlptPathAnchor;
    anchorHskLesson: CurriculumLesson;
  };
  n3VocabStep?: {
    anchor: N3VocabPathAnchor;
    anchorHskLesson: CurriculumLesson;
  };
  n3Step?: {
    anchor: N3PathAnchor;
    anchorHskLesson: CurriculumLesson;
  };
}

export interface PathUnit {
  key: string;
  stageId: CurriculumStageId;
  code: string; // e.g. 'M1' | 'Phần 1 · M1'
  title: string;
  nodes: PathNode[];
  hskCount: number;
  jlptCount: number;
  anchors: Array<{ anchor: JlptPathAnchor; hskLesson: CurriculumLesson }>;
  n3VocabAnchors: Array<{ anchor: N3VocabPathAnchor; hskLesson: CurriculumLesson }>;
  n3Anchors: Array<{ anchor: N3PathAnchor; hskLesson: CurriculumLesson }>;
}

export interface StagePathBundle {
  stage: CurriculumStage;
  units: PathUnit[];
  appendixLessons: CurriculumLesson[];
  totalCoreNodes: number;
}

export function makeJlptNodeId(jlptLevel: MinnaJlptLevel, minnaLesson: number, step: 'vocab' | 'grammar'): string {
  return `jlpt:${jlptLevel.toLowerCase()}:${minnaLesson}:${step}`;
}

function compactHskNodeLabel(title: string): string {
  const clean = stripLessonPrefix(title);
  // Keep readable concise caption (prefer CJK + Vietnamese/English phrase up to ~30 chars)
  const trimmed = clean.replace(/\s+/g, ' ').trim();
  return trimmed.length > 34 ? `${trimmed.slice(0, 33).trim()}…` : trimmed;
}

function buildStagePathUnits(
  stage: CurriculumStage,
  jlptAnchors: JlptPathAnchor[] = [],
  n3Anchors: N3PathAnchor[] = [],
  n3VocabAnchors: N3VocabPathAnchor[] = [],
): StagePathBundle {
  const anchorsByHskId = new Map<string, JlptPathAnchor[]>();
  for (const a of jlptAnchors) {
    const arr = anchorsByHskId.get(a.afterHskLessonId) ?? [];
    arr.push(a);
    anchorsByHskId.set(a.afterHskLessonId, arr);
  }
  const n3VocabByHskId = new Map<string, N3VocabPathAnchor[]>();
  for (const a of n3VocabAnchors) {
    const arr = n3VocabByHskId.get(a.afterHskLessonId) ?? [];
    arr.push(a);
    n3VocabByHskId.set(a.afterHskLessonId, arr);
  }
  const n3ByHskId = new Map<string, N3PathAnchor[]>();
  for (const a of n3Anchors) {
    const arr = n3ByHskId.get(a.afterHskLessonId) ?? [];
    arr.push(a);
    n3ByHskId.set(a.afterHskLessonId, arr);
  }

  const modules = groupStageByModules(stage);
  const units: PathUnit[] = [];
  const appendixLessons: CurriculumLesson[] = [];

  for (const mod of modules) {
    if (mod.moduleIndex === 14) {
      appendixLessons.push(...mod.lessons);
      continue;
    }

    const code = mod.partLabel ? `${mod.partLabel} · M${mod.moduleIndex}` : `M${mod.moduleIndex}`;
    const nodes: PathNode[] = [];
    const unitAnchors: Array<{ anchor: JlptPathAnchor; hskLesson: CurriculumLesson }> = [];
    const unitN3VocabAnchors: Array<{ anchor: N3VocabPathAnchor; hskLesson: CurriculumLesson }> = [];
    const unitN3Anchors: Array<{ anchor: N3PathAnchor; hskLesson: CurriculumLesson }> = [];
    let hskCount = 0;
    let jlptCount = 0;

    for (const lesson of mod.lessons) {
      hskCount++;
      nodes.push({
        id: lesson.id,
        kind: 'hsk',
        stageId: stage.id,
        unitKey: mod.key,
        title: stripLessonPrefix(lesson.title),
        shortTitle: compactHskNodeLabel(lesson.title),
        badge: lesson.hskLevel,
        hskLesson: lesson,
      });

      const attached = anchorsByHskId.get(lesson.id);
      if (attached) {
        for (const anchor of attached) {
          unitAnchors.push({ anchor, hskLesson: lesson });
          // Minato study order: Vocab video first, Grammar video immediately after
          nodes.push({
            id: makeJlptNodeId(anchor.jlptLevel, anchor.minnaLesson, 'vocab'),
            kind: 'jlpt_vocab',
            stageId: stage.id,
            unitKey: mod.key,
            title: `Từ vựng · Minna Bài ${anchor.minnaLesson}`,
            shortTitle: `Từ vựng · Bài ${anchor.minnaLesson}`,
            badge: anchor.jlptLevel,
            jlptStep: {
              jlptLevel: anchor.jlptLevel,
              minnaLesson: anchor.minnaLesson,
              step: 'vocab',
              anchor,
              anchorHskLesson: lesson,
            },
          });
          nodes.push({
            id: makeJlptNodeId(anchor.jlptLevel, anchor.minnaLesson, 'grammar'),
            kind: 'jlpt_grammar',
            stageId: stage.id,
            unitKey: mod.key,
            title: `Ngữ pháp · Minna Bài ${anchor.minnaLesson}`,
            shortTitle: `Ngữ pháp · Bài ${anchor.minnaLesson}`,
            badge: anchor.jlptLevel,
            jlptStep: {
              jlptLevel: anchor.jlptLevel,
              minnaLesson: anchor.minnaLesson,
              step: 'grammar',
              anchor,
              anchorHskLesson: lesson,
            },
          });
          jlptCount += 2;
        }
      }

      // Always insert N3/N2 Vocab before N3 Grammar when both attach to the same HSK anchor lesson
      const attachedN3Vocab = n3VocabByHskId.get(lesson.id);
      if (attachedN3Vocab) {
        for (const n3v of attachedN3Vocab) {
          const lvl = n3v.jlptLevel ?? 'N3';
          unitN3VocabAnchors.push({ anchor: n3v, hskLesson: lesson });
          const shortTitle = `Từ vựng ${lvl} · Bài ${n3v.lesson}`;
          nodes.push({
            id: n3v.id,
            kind: 'jlpt_n3_vocab',
            stageId: stage.id,
            unitKey: mod.key,
            title: `${shortTitle} — ${n3v.titleEn}`,
            shortTitle,
            badge: lvl,
            n3VocabStep: {
              anchor: n3v,
              anchorHskLesson: lesson,
            },
          });
          jlptCount += 1;
        }
      }

      const attachedN3 = n3ByHskId.get(lesson.id);
      if (attachedN3) {
        for (const n3Anchor of attachedN3) {
          unitN3Anchors.push({ anchor: n3Anchor, hskLesson: lesson });
          const isSuki = n3Anchor.ch === 10;
          const shortTitle = isSuki ? n3Anchor.lesson : `N3 · Bài ${n3Anchor.lesson}`;
          nodes.push({
            id: n3Anchor.id,
            kind: 'jlpt_n3_grammar',
            stageId: stage.id,
            unitKey: mod.key,
            title: `${shortTitle} — ${n3Anchor.title}`,
            shortTitle,
            badge: 'N3',
            n3Step: {
              anchor: n3Anchor,
              anchorHskLesson: lesson,
            },
          });
          jlptCount += 1;
        }
      }
    }

    units.push({
      key: mod.key,
      stageId: stage.id,
      code,
      title: mod.title,
      nodes,
      hskCount,
      jlptCount,
      anchors: unitAnchors,
      n3VocabAnchors: unitN3VocabAnchors,
      n3Anchors: unitN3Anchors,
    });
  }

  return {
    stage,
    units,
    appendixLessons,
    totalCoreNodes: units.reduce((acc, u) => acc + u.nodes.length, 0),
  };
}

export function buildFullLinearPath(curriculum: CurriculumDataset): {
  bundles: StagePathBundle[];
  allCoreNodes: PathNode[];
  nodeById: Map<string, { node: PathNode; index: number }>;
  appendixLessonById: Map<string, { lesson: CurriculumLesson; stage: CurriculumStage; next: CurriculumLesson | null }>;
} {
  const anchors = curriculum.jlptAnchors ?? [];
  const n3Anchors = curriculum.n3Anchors ?? [];
  const n3VocabAnchors = curriculum.n3VocabAnchors ?? [];
  const bundles = curriculum.stages.map((st) => buildStagePathUnits(st, anchors, n3Anchors, n3VocabAnchors));
  const allCoreNodes = bundles.flatMap((b) => b.units.flatMap((u) => u.nodes));
  const nodeById = new Map<string, { node: PathNode; index: number }>();
  allCoreNodes.forEach((node, index) => nodeById.set(node.id, { node, index }));

  const appendixLessonById = new Map<
    string,
    { lesson: CurriculumLesson; stage: CurriculumStage; next: CurriculumLesson | null }
  >();
  for (const b of bundles) {
    b.appendixLessons.forEach((lesson, idx) => {
      appendixLessonById.set(lesson.id, {
        lesson,
        stage: b.stage,
        next: b.appendixLessons[idx + 1] ?? null,
      });
    });
  }

  return { bundles, allCoreNodes, nodeById, appendixLessonById };
}

export function pickNextPathNode(
  allCoreNodes: PathNode[],
  progressMap: Map<string, LessonProgressRecord>,
): PathNode | null {
  return allCoreNodes.find((n) => !progressMap.has(n.id)) ?? allCoreNodes[0] ?? null;
}

// Shared module-level cache for Minna N5 / N4 datasets across MinnaN5View & PathJlptLessonView
const minnaCourseCache: Partial<Record<MinnaJlptLevel, N5CourseDataset>> = {};
const minnaCourseInflight: Partial<Record<MinnaJlptLevel, Promise<N5CourseDataset>>> = {};

export function getCachedMinnaCourse(level: MinnaJlptLevel): N5CourseDataset | null {
  return minnaCourseCache[level] ?? null;
}

export function loadMinnaCourse(level: MinnaJlptLevel): Promise<N5CourseDataset> {
  if (minnaCourseCache[level]) return Promise.resolve(minnaCourseCache[level]!);
  if (!minnaCourseInflight[level]) {
    const url = level === 'N4' ? '/data/n4-course.json' : '/data/n5-course.json';
    minnaCourseInflight[level] = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`Không tải được ${url} (HTTP ${r.status})`);
        return r.json() as Promise<N5CourseDataset>;
      })
      .then((data) => {
        minnaCourseCache[level] = data;
        return data;
      })
      .catch((err) => {
        delete minnaCourseInflight[level];
        throw err;
      });
  }
  return minnaCourseInflight[level]!;
}

let n3VocabCache: N3VocabCourseDataset | null = null;
let n3VocabInflight: Promise<N3VocabCourseDataset> | null = null;
let n2VocabCache: N3VocabCourseDataset | null = null;
let n2VocabInflight: Promise<N3VocabCourseDataset> | null = null;

export function getCachedN3VocabCourse(): N3VocabCourseDataset | null {
  return n3VocabCache;
}

export function loadN3VocabCourse(): Promise<N3VocabCourseDataset> {
  if (n3VocabCache) return Promise.resolve(n3VocabCache);
  if (!n3VocabInflight) {
    const url = '/data/n3-vocab-course.json';
    n3VocabInflight = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`Không tải được ${url} (HTTP ${r.status})`);
        return r.json() as Promise<N3VocabCourseDataset>;
      })
      .then((data) => {
        n3VocabCache = data;
        return data;
      })
      .catch((err) => {
        n3VocabInflight = null;
        throw err;
      });
  }
  return n3VocabInflight;
}

export function getCachedN2VocabCourse(): N3VocabCourseDataset | null {
  return n2VocabCache;
}

export function loadN2VocabCourse(): Promise<N3VocabCourseDataset> {
  if (n2VocabCache) return Promise.resolve(n2VocabCache);
  if (!n2VocabInflight) {
    const url = '/data/n2-vocab-course.json';
    n2VocabInflight = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`Không tải được ${url} (HTTP ${r.status})`);
        return r.json() as Promise<N3VocabCourseDataset>;
      })
      .then((data) => {
        n2VocabCache = data;
        return data;
      })
      .catch((err) => {
        n2VocabInflight = null;
        throw err;
      });
  }
  return n2VocabInflight;
}

let kanjiAtlasCache: KanjiAtlasDataset | null = null;
let kanjiAtlasInflight: Promise<KanjiAtlasDataset> | null = null;

export function getCachedKanjiAtlas(): KanjiAtlasDataset | null {
  return kanjiAtlasCache;
}

export function loadKanjiAtlas(): Promise<KanjiAtlasDataset> {
  if (kanjiAtlasCache) return Promise.resolve(kanjiAtlasCache);
  if (!kanjiAtlasInflight) {
    const url = '/data/kanji-atlas.json';
    kanjiAtlasInflight = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`Không tải được ${url} (HTTP ${r.status})`);
        return r.json() as Promise<KanjiAtlasDataset>;
      })
      .then((data) => {
        kanjiAtlasCache = data;
        return data;
      })
      .catch((err) => {
        kanjiAtlasInflight = null;
        throw err;
      });
  }
  return kanjiAtlasInflight;
}
