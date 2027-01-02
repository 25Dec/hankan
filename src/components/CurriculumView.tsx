'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { AlertTriangle, ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import type {
  CurriculumDataset,
  CurriculumLesson,
  CurriculumStageId,
  GrammarMapping,
  VocabMapping,
} from '@/types/vocab';
import type { LessonProgressRecord, SrsRecord } from '@/lib/db';
import type { SearchIndex } from '@/lib/search';
import { countLessonsCompletedToday } from '@/lib/curriculum';
import {
  buildFullLinearPath,
  pickNextPathNode,
  type PathNode,
} from '@/lib/linear-path';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { LinearPathUnit } from '@/components/LinearPathUnit';

const LessonLoadingFallback = () => (
  <div role="status" aria-live="polite" className="py-20 text-center text-sm text-muted-foreground">
    Đang nạp nội dung bài học...
  </div>
);

const LessonView = dynamic(
  () => import('@/components/LessonView').then((m) => m.LessonView),
  { loading: LessonLoadingFallback },
);
const PathJlptLessonView = dynamic(
  () => import('@/components/PathJlptLessonView').then((m) => m.PathJlptLessonView),
  { loading: LessonLoadingFallback },
);
const PathN3GrammarView = dynamic(
  () => import('@/components/PathN3GrammarView').then((m) => m.PathN3GrammarView),
  { loading: LessonLoadingFallback },
);
const PathN3VocabView = dynamic(
  () => import('@/components/PathN3VocabView').then((m) => m.PathN3VocabView),
  { loading: LessonLoadingFallback },
);

export interface CurriculumViewProps {
  curriculum: CurriculumDataset;
  fullCurriculumReady?: boolean;
  index: SearchIndex | null;
  mappingMap: Map<string, VocabMapping>;
  grammarMappingMap: Map<string, GrammarMapping>;
  srsCards: SrsRecord[];
  lessonProgress: LessonProgressRecord[];
  activeLessonId: string | null;
  onActiveLessonChange: (id: string | null) => void;
  externalStageId?: CurriculumStageId;
  onStageChange?: (id: CurriculumStageId) => void;
  onToggleSrs: (mapping: Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>) => void;
  onCompleteLesson: (
    lesson: CurriculumLesson,
    srsEntries: Array<Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>>,
    quizResult?: { score: number; total: number },
  ) => Promise<{ addedSrs: number }>;
  onCompletePathStep: (lessonId: string) => Promise<void>;
  onResetProgress: () => Promise<void>;
  onGoSrs: () => void;
}

export function CurriculumView({
  curriculum,
  fullCurriculumReady = true,
  index,
  mappingMap,
  grammarMappingMap,
  srsCards,
  lessonProgress,
  activeLessonId,
  onActiveLessonChange,
  externalStageId,
  onStageChange,
  onToggleSrs,
  onCompleteLesson,
  onCompletePathStep,
  onResetProgress,
  onGoSrs,
}: CurriculumViewProps) {
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const srsMap = useMemo(() => new Map(srsCards.map((c) => [c.mappingId, c])), [srsCards]);
  const progressMap = useMemo(
    () => new Map(lessonProgress.map((p) => [p.lessonId, p])),
    [lessonProgress],
  );
  const allMappingsList = useMemo(() => [...mappingMap.values()], [mappingMap]);

  const pathData = useMemo(() => buildFullLinearPath(curriculum), [curriculum]);
  const nextNode = useMemo(
    () => pickNextPathNode(pathData.allCoreNodes, progressMap),
    [pathData.allCoreNodes, progressMap],
  );
  const completedToday = useMemo(
    () => countLessonsCompletedToday(lessonProgress),
    [lessonProgress],
  );
  const completedCoreCount = useMemo(
    () => pathData.allCoreNodes.filter((n) => progressMap.has(n.id)).length,
    [pathData.allCoreNodes, progressMap],
  );

  const [selectedStageId, setSelectedStageIdState] = useState<CurriculumStageId>(
    () => externalStageId ?? nextNode?.stageId ?? 1,
  );
  const setSelectedStageId = (id: CurriculumStageId) => {
    setSelectedStageIdState(id);
    onStageChange?.(id);
  };
  useEffect(() => {
    if (externalStageId && externalStageId !== selectedStageId) {
      setSelectedStageIdState(externalStageId);
    }
  }, [externalStageId, selectedStageId]);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  async function handleConfirmReset() {
    if (resetting) return;
    setResetting(true);
    try {
      await onResetProgress();
      setSelectedStageId(1);
      setResetOpen(false);
    } finally {
      setResetting(false);
    }
  }

  const selectedBundle =
    pathData.bundles.find((b) => b.stage.id === selectedStageId) ?? pathData.bundles[0];

  function openNode(node: PathNode) {
    setSelectedStageId(node.stageId);
    onActiveLessonChange(node.id);
  }

  function handleTabKeyDown(e: React.KeyboardEvent, idx: number) {
    const count = pathData.bundles.length;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    const nextStage = pathData.bundles[nextIdx].stage;
    setSelectedStageId(nextStage.id);
    tabRefs.current[nextIdx]?.focus();
  }

  // Active lesson routing: JLPT step OR core HSK node OR HSK 5-6 m14 appendix
  if (activeLessonId) {
    if (!index || !fullCurriculumReady) {
      return <LessonLoadingFallback />;
    }
    const coreHit = pathData.nodeById.get(activeLessonId);
    if (coreHit) {
      const { node, index: nodeIdx } = coreHit;
      const nextLinearNode = pathData.allCoreNodes[nodeIdx + 1] ?? null;

      if (node.kind === 'jlpt_n3_vocab' && node.n3VocabStep) {
        return (
          <PathN3VocabView
            node={node}
            nextNode={nextLinearNode}
            index={index}
            mappings={allMappingsList}
            srsMap={srsMap}
            progress={progressMap.get(node.id)}
            onBack={() => onActiveLessonChange(null)}
            onToggleSrs={onToggleSrs}
            onCompleteStep={onCompletePathStep}
            onOpenNode={openNode}
          />
        );
      }

      if (node.kind === 'jlpt_n3_grammar' && node.n3Step) {
        return (
          <PathN3GrammarView
            node={node}
            nextNode={nextLinearNode}
            grammarMappingMap={grammarMappingMap}
            progress={progressMap.get(node.id)}
            onBack={() => onActiveLessonChange(null)}
            onCompleteStep={onCompletePathStep}
            onOpenNode={openNode}
          />
        );
      }

      if (node.kind !== 'hsk' && node.jlptStep) {
        return (
          <PathJlptLessonView
            node={node}
            nextNode={nextLinearNode}
            index={index}
            mappings={allMappingsList}
            grammarMappingMap={grammarMappingMap}
            srsMap={srsMap}
            progress={progressMap.get(node.id)}
            onBack={() => onActiveLessonChange(null)}
            onToggleSrs={onToggleSrs}
            onCompleteStep={onCompletePathStep}
            onOpenNode={openNode}
          />
        );
      }

      if (node.kind === 'hsk' && node.hskLesson) {
        const stage = curriculum.stages.find((s) => s.id === node.stageId) ?? curriculum.stages[0];
        const stageMappings = stage.lessons
          .flatMap((l) => l.vocabItems.flatMap((v) => v.mappingIds))
          .map((id) => mappingMap.get(id))
          .filter((m): m is VocabMapping => Boolean(m));
        const fallbackMappings = stageMappings.length >= 12 ? stageMappings : allMappingsList;
        return (
          <LessonView
            lesson={node.hskLesson}
            stage={stage}
            nextLesson={null}
            nextPathStep={
              nextLinearNode
                ? {
                    label: `${nextLinearNode.badge} · ${nextLinearNode.shortTitle}`,
                    onOpen: () => openNode(nextLinearNode),
                  }
                : undefined
            }
            index={index}
            mappingMap={mappingMap}
            grammarMappingMap={grammarMappingMap}
            fallbackMappings={fallbackMappings}
            srsMap={srsMap}
            progress={progressMap.get(node.hskLesson.id)}
            onBack={() => onActiveLessonChange(null)}
            onToggleSrs={onToggleSrs}
            onCompleteLesson={onCompleteLesson}
            onOpenLesson={(l) => {
              setSelectedStageId(l.stage);
              onActiveLessonChange(l.id);
            }}
            onGoSrs={onGoSrs}
          />
        );
      }
    }

    const appendixHit = pathData.appendixLessonById.get(activeLessonId);
    if (appendixHit) {
      return (
        <LessonView
          lesson={appendixHit.lesson}
          stage={appendixHit.stage}
          nextLesson={appendixHit.next}
          index={index}
          mappingMap={mappingMap}
          grammarMappingMap={grammarMappingMap}
          fallbackMappings={allMappingsList}
          srsMap={srsMap}
          progress={progressMap.get(appendixHit.lesson.id)}
          onBack={() => onActiveLessonChange(null)}
          onToggleSrs={onToggleSrs}
          onCompleteLesson={onCompleteLesson}
          onOpenLesson={(l) => {
            setSelectedStageId(l.stage);
            onActiveLessonChange(l.id);
          }}
          onGoSrs={onGoSrs}
        />
      );
    }
  }

  const defaultOpenUnitKey =
    nextNode && nextNode.stageId === selectedStageId
      ? nextNode.unitKey
      : selectedBundle.units[0]?.key;

  const doneInSelectedStage = selectedBundle.units
    .flatMap((u) => u.nodes)
    .filter((n) => progressMap.has(n.id)).length;
  const appendixDoneCount = selectedBundle.appendixLessons.filter((l) =>
    progressMap.has(l.id),
  ).length;
  const appendixWordCount = selectedBundle.appendixLessons.reduce(
    (a, l) => a + l.vocabItems.length,
    0,
  );

  return (
    <div className="space-y-6">
      {/* Distilled 1-Row Header: Title + Quiet Progress + Actions */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Lộ trình</h1>
          <span className="text-xs text-muted-foreground tabular-nums">
            Hôm nay {completedToday}/1 · {completedCoreCount}/{pathData.allCoreNodes.length} bước
          </span>
        </div>

        <div className="flex items-center gap-2">
          {lessonProgress.length > 0 && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => setResetOpen(true)}
            >
              <RotateCcw className="size-3.5" />
              Đặt lại
            </Button>
          )}
          {nextNode && (
            <Button
              type="button"
              size="sm"
              aria-label={`Học tiếp: ${nextNode.badge} ${nextNode.title}`}
              title={`${nextNode.badge} · ${nextNode.title}`}
              onClick={() => openNode(nextNode)}
            >
              Học tiếp
              <ArrowRight className="size-4" />
            </Button>
          )}
        </div>
      </header>

      {/* Quiet Stage Tablist (clean HSK 1–6 labels + single active-stage counter on the right) */}
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-border">
          <div className="hsk-tablist min-w-0 flex-1 gap-1" role="tablist" aria-label="Chọn chặng HSK 1–6">
            {pathData.bundles.map((bundle, idx) => {
              const active = bundle.stage.id === selectedStageId;
              return (
                <button
                  key={bundle.stage.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  id={`${baseId}-tab-${bundle.stage.id}`}
                  role="tab"
                  aria-selected={active}
                  aria-controls={`${baseId}-panel`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setSelectedStageId(bundle.stage.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`hsk-tab inline-flex items-center px-3 py-2.5 text-sm font-bold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset ${
                    active ? 'text-zh' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {bundle.stage.title}
                </button>
              );
            })}
          </div>

          <span className="shrink-0 pb-1 text-xs text-muted-foreground tabular-nums whitespace-nowrap">
            {doneInSelectedStage}/{selectedBundle.totalCoreNodes} bước
          </span>
        </div>

        {/* HeyChina-style Winding S-Curve Units */}
        <div
          id={`${baseId}-panel`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${selectedBundle.stage.id}`}
          className="space-y-6"
        >
          {selectedBundle.units.map((unit) => (
            <LinearPathUnit
              key={`${selectedBundle.stage.id}-${unit.key}`}
              unit={unit}
              defaultOpen={unit.key === defaultOpenUnitKey}
              activeNodeId={nextNode?.id ?? null}
              progressMap={progressMap}
              onOpenNode={openNode}
            />
          ))}

          {/* Collapsed HSK 5-6 m14 Appendix Vocabulary Shelf (default closed) */}
          {selectedBundle.appendixLessons.length > 0 && (
            <details className="hsk-module overflow-hidden rounded-2xl border border-border bg-card">
              <summary className="flex cursor-pointer items-center gap-3 px-4 py-4 select-none hover:bg-muted/35 sm:px-5">
                <span className="font-mono text-xs font-bold tabular-nums text-zh">PL</span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-foreground">
                    Phụ lục từ vựng mở rộng ({selectedBundle.stage.title})
                  </div>
                  <div className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                    {appendixDoneCount}/{selectedBundle.appendixLessons.length} phần · {appendixWordCount.toLocaleString('vi-VN')} từ mới (học bổ sung ngoài trục video)
                  </div>
                </div>
              </summary>
              <div className="grid grid-cols-2 gap-2 border-t border-border-subtle p-4 sm:grid-cols-3 md:grid-cols-4 sm:p-5">
                {selectedBundle.appendixLessons.map((lesson, idx) => {
                  const done = progressMap.has(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => onActiveLessonChange(lesson.id)}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs tabular-nums ${
                        done
                          ? 'border-ok-border bg-ok-soft text-ok font-semibold'
                          : 'border-border-subtle bg-background text-foreground hover:border-zh-border hover:bg-zh-soft/50'
                      }`}
                    >
                      <span className="truncate font-medium">
                        Phần {idx + 1}/{selectedBundle.appendixLessons.length}
                      </span>
                      {done ? (
                        <CheckCircle2 className="size-3.5 shrink-0 text-ok" />
                      ) : (
                        <span className="shrink-0 text-[11px] text-muted-foreground">
                          {lesson.vocabItems.length} từ
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </details>
          )}
        </div>
      </section>

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent className="w-[min(92vw,25rem)]">
          <DialogHeader>
            <DialogTitle>Đặt lại tiến độ lộ trình?</DialogTitle>
            <DialogDescription>
              Đưa toàn bộ trạng thái hoàn thành bài học trên Lộ trình về mốc ban đầu.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-start gap-2 rounded-lg border border-warn-border bg-warn-soft p-3 text-xs leading-relaxed text-warn">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span className="tabular-nums">
              Sẽ xóa tiến độ của <strong>{lessonProgress.length} bước đã học</strong>. Kho thẻ SRS ({srsCards.length} thẻ) vẫn được giữ nguyên.
            </span>
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setResetOpen(false)}>
              Hủy
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={resetting}
              onClick={() => void handleConfirmReset()}
            >
              <RotateCcw className="size-3.5" />
              {resetting ? 'Đang đặt lại...' : 'Đặt lại lộ trình'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
