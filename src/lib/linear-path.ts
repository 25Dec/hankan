import type {
  CurriculumDataset,
  CurriculumLesson,
  CurriculumStage,
  CurriculumStageId,
  JlptLevel,
  JlptPathAnchor,
  N3PathAnchor,
  N5CourseDataset,
} from '../types/vocab';
import type { LessonProgressRecord } from './db';
import { groupStageByModules, stripLessonPrefix } from './curriculum.ts';

export type PathNodeKind = 'hsk' | 'jlpt_vocab' | 'jlpt_grammar' | 'jlpt_n3_grammar';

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
    jlptLevel: JlptLevel;
    minnaLesson: number;
    step: 'vocab' | 'grammar';
    anchor: JlptPathAnchor;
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
  n3Anchors: Array<{ anchor: N3PathAnchor; hskLesson: CurriculumLesson }>;
}

export interface StagePathBundle {
  stage: CurriculumStage;
  units: PathUnit[];
  appendixLessons: CurriculumLesson[];
  totalCoreNodes: number;
}

export function makeJlptNodeId(jlptLevel: JlptLevel, minnaLesson: number, step: 'vocab' | 'grammar'): string {
  return `jlpt:${jlptLevel.toLowerCase()}:${minnaLesson}:${step}`;
}

function compactHskNodeLabel(title: string): string {
  const clean = stripLessonPrefix(title);
  // Keep readable concise caption (prefer CJK + Vietnamese/English phrase up to ~30 chars)
  const trimmed = clean.replace(/\s+/g, ' ').trim();
  return trimmed.length > 34 ? `${trimmed.slice(0, 33).trim()}…` : trimmed;
}

export function buildStagePathUnits(
  stage: CurriculumStage,
  jlptAnchors: JlptPathAnchor[] = [],
  n3Anchors: N3PathAnchor[] = [],
): StagePathBundle {
  const anchorsByHskId = new Map<string, JlptPathAnchor[]>();
  for (const a of jlptAnchors) {
    const arr = anchorsByHskId.get(a.afterHskLessonId) ?? [];
    arr.push(a);
    anchorsByHskId.set(a.afterHskLessonId, arr);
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
  const bundles = curriculum.stages.map((st) => buildStagePathUnits(st, anchors, n3Anchors));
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
const minnaCourseCache: Partial<Record<JlptLevel, N5CourseDataset>> = {};
const minnaCourseInflight: Partial<Record<JlptLevel, Promise<N5CourseDataset>>> = {};

export function getCachedMinnaCourse(level: JlptLevel): N5CourseDataset | null {
  return minnaCourseCache[level] ?? null;
}

export function loadMinnaCourse(level: JlptLevel): Promise<N5CourseDataset> {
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
