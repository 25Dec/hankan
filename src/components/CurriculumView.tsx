'use client';

import { useId, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Play,
} from 'lucide-react';
import type {
  CurriculumDataset,
  CurriculumLesson,
  CurriculumStageId,
  GrammarMapping,
  VocabMapping,
} from '@/types/vocab';
import type { LessonProgressRecord, SrsRecord } from '@/lib/db';
import type { SearchIndex } from '@/lib/search';
import {
  computeLessonStats,
  computeStageStats,
  countLessonsCompletedToday,
  groupStageByModules,
  normalizeModuleTitle,
  pickNextLesson,
  stripLessonPrefix,
} from '@/lib/curriculum';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { LessonView } from '@/components/LessonView';

type StageLessonFilter = 'all' | 'mapped' | 'unmapped';

export interface CurriculumViewProps {
  curriculum: CurriculumDataset;
  index: SearchIndex;
  mappingMap: Map<string, VocabMapping>;
  grammarMappingMap: Map<string, GrammarMapping>;
  srsCards: SrsRecord[];
  dueCount: number;
  lessonProgress: LessonProgressRecord[];
  activeLessonId: string | null;
  onActiveLessonChange: (id: string | null) => void;
  onToggleSrs: (mapping: Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>) => void;
  onCompleteLesson: (
    lesson: CurriculumLesson,
    srsEntries: Array<Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>>,
    quizResult?: { score: number; total: number },
  ) => Promise<{ addedSrs: number }>;
  onGoSrs: () => void;
}

export function CurriculumView({
  curriculum,
  index,
  mappingMap,
  grammarMappingMap,
  srsCards,
  dueCount,
  lessonProgress,
  activeLessonId,
  onActiveLessonChange,
  onToggleSrs,
  onCompleteLesson,
  onGoSrs,
}: CurriculumViewProps) {
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const srsMap = useMemo(() => new Map(srsCards.map((c) => [c.mappingId, c])), [srsCards]);
  const progressMap = useMemo(
    () => new Map(lessonProgress.map((p) => [p.lessonId, p])),
    [lessonProgress],
  );

  const nextLesson = useMemo(
    () => pickNextLesson(curriculum, progressMap),
    [curriculum, progressMap],
  );
  const completedToday = useMemo(
    () => countLessonsCompletedToday(lessonProgress),
    [lessonProgress],
  );

  const [selectedStageId, setSelectedStageId] = useState<CurriculumStageId>(
    () => nextLesson?.stage ?? 1,
  );
  const [lessonFilter, setLessonFilter] = useState<StageLessonFilter>('all');

  const stageStatsList = useMemo(
    () => curriculum.stages.map((st) => ({ stage: st, stats: computeStageStats(st, srsMap, progressMap) })),
    [curriculum.stages, srsMap, progressMap],
  );

  const selectedStage =
    curriculum.stages.find((s) => s.id === selectedStageId) ?? curriculum.stages[0];

  const allMappingsList = useMemo(() => [...mappingMap.values()], [mappingMap]);

  const moduleGroups = useMemo(() => {
    const raw = groupStageByModules(selectedStage);
    if (lessonFilter === 'all') return raw;
    return raw
      .map((mod) => ({
        ...mod,
        lessons: mod.lessons.filter((l) => {
          const hasMapped =
            l.vocabItems.some((v) => v.mappingStatus === 'mapped') ||
            l.grammarItems.some((g) => g.mappingStatus === 'mapped');
          return lessonFilter === 'mapped' ? hasMapped : !hasMapped;
        }),
      }))
      .filter((mod) => mod.lessons.length > 0);
  }, [selectedStage, lessonFilter]);

  const activeLessonCtx = useMemo(() => {
    if (!activeLessonId) return null;
    for (const st of curriculum.stages) {
      const idx = st.lessons.findIndex((l) => l.id === activeLessonId);
      if (idx !== -1) {
        const lesson = st.lessons[idx];
        const nextInStage = st.lessons[idx + 1] ?? null;
        const stageMappings = st.lessons
          .flatMap((l) => l.vocabItems.flatMap((v) => v.mappingIds))
          .map((id) => mappingMap.get(id))
          .filter((m): m is VocabMapping => Boolean(m));
        const fallbackMappings = stageMappings.length >= 12 ? stageMappings : allMappingsList;
        return { stage: st, lesson, idx, nextInStage, fallbackMappings };
      }
    }
    return null;
  }, [activeLessonId, curriculum.stages, mappingMap, allMappingsList]);

  function handleTabKeyDown(e: React.KeyboardEvent, idx: number) {
    const count = curriculum.stages.length;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    const nextStage = curriculum.stages[nextIdx];
    setSelectedStageId(nextStage.id);
    setLessonFilter('all');
    tabRefs.current[nextIdx]?.focus();
  }

  if (activeLessonCtx) {
    return (
      <LessonView
        lesson={activeLessonCtx.lesson}
        stage={activeLessonCtx.stage}
        nextLesson={activeLessonCtx.nextInStage}
        index={index}
        mappingMap={mappingMap}
        grammarMappingMap={grammarMappingMap}
        fallbackMappings={activeLessonCtx.fallbackMappings}
        srsMap={srsMap}
        progress={progressMap.get(activeLessonCtx.lesson.id)}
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

  const nextLessonStats = nextLesson
    ? computeLessonStats(nextLesson, srsMap, progressMap)
    : null;
  const nextModuleTitle = nextLesson
    ? normalizeModuleTitle(nextLesson.source.moduleTitle, nextLesson.source.moduleIndex)
    : '';
  const defaultOpenModuleKey = nextLesson
    ? `${nextLesson.source.courseSlug}::${nextLesson.source.moduleIndex}`
    : moduleGroups[0]?.key;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Minimal Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-extrabold tracking-tight">Lộ trình</h1>
        <p className="text-xs text-muted-foreground tabular-nums">
          Hôm nay {completedToday}/1 bài · Tiến độ {lessonProgress.length}/{curriculum.totalLessons}
        </p>
      </div>

      {/* Single Focal Next-Lesson Card */}
      {nextLesson && nextLessonStats && (
        <Card className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1.5">
            <div className="text-xs font-medium text-muted-foreground">
              Tiếp theo · <span className="font-semibold text-zh">{nextLesson.hskLevel}</span> · {nextModuleTitle}
            </div>
            <h2 className="truncate text-xl font-bold tracking-tight text-foreground">
              {stripLessonPrefix(nextLesson.title)}
            </h2>
            <p className="text-xs text-muted-foreground tabular-nums">
              {nextLessonStats.totalVocab} từ
              {nextLesson.grammarItems.length > 0 && ` · ${nextLesson.grammarItems.length} ngữ pháp`}
              {nextLessonStats.mappedVocab > 0 && (
                <>
                  {' '}· <span className="font-medium text-ja">{nextLessonStats.mappedVocab} liên kết JLPT</span>
                </>
              )}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {dueCount > 0 && (
              <Button type="button" variant="outline" onClick={onGoSrs}>
                Ôn {dueCount} SRS
              </Button>
            )}
            <Button
              type="button"
              size="lg"
              onClick={() => {
                setSelectedStageId(nextLesson.stage);
                onActiveLessonChange(nextLesson.id);
              }}
            >
              <Play className="size-4 fill-current" />
              Bắt đầu học
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </Card>
      )}

      {/* Separated Tablist Border + Quiet Filter Row (fixes F5 detached underline at 768px) */}
      <section className="space-y-4">
        <div className="space-y-3">
          <div className="border-b border-border">
            <div
              className="hsk-tablist gap-1"
              role="tablist"
              aria-label="Chọn cấp độ HSK"
            >
              {stageStatsList.map(({ stage, stats }, idx) => {
                const active = stage.id === selectedStageId;
                return (
                  <button
                    key={stage.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    id={`${baseId}-tab-${stage.id}`}
                    role="tab"
                    aria-selected={active}
                    aria-controls={`${baseId}-panel`}
                    tabIndex={active ? 0 : -1}
                    onClick={() => {
                      setSelectedStageId(stage.id);
                      setLessonFilter('all');
                    }}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`hsk-tab inline-flex items-baseline gap-1.5 px-3 py-2.5 text-sm font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset ${
                      active ? 'text-zh' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span>{stage.title}</span>
                    <span className="text-xs font-normal tabular-nums text-muted-foreground">
                      {stats.completedLessons}/{stats.totalLessons}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="flex flex-wrap items-center justify-between gap-2 text-xs"
            role="group"
            aria-label="Lọc bài học"
          >
            <div className="flex items-center gap-3">
              {([
                ['all', 'Tất cả'],
                ['mapped', 'Có JLPT'],
                ['unmapped', 'Chỉ HSK'],
              ] as Array<[StageLessonFilter, string]>).map(([val, label]) => {
                const active = lessonFilter === val;
                return (
                  <button
                    key={val}
                    type="button"
                    data-touch-target=""
                    aria-pressed={active}
                    onClick={() => setLessonFilter(val)}
                    className={`px-1 transition-colors ${
                      active
                        ? 'font-bold text-foreground underline underline-offset-4'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <span className="text-muted-foreground tabular-nums">
              {moduleGroups.reduce((a, m) => a + m.lessons.length, 0)} bài
            </span>
          </div>
        </div>

        {/* Module-Grouped Lesson Accordions */}
        <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${selectedStage.id}`}>
          {moduleGroups.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-xs text-muted-foreground">
              Không có bài học nào khớp bộ lọc này trong {selectedStage.title}.
            </div>
          ) : (
            <div className="space-y-2.5">
              {moduleGroups.map((mod, mIdx) => {
                const shouldOpen =
                  lessonFilter !== 'all' ||
                  mod.key === defaultOpenModuleKey ||
                  (nextLesson?.stage !== selectedStageId && mIdx === 0);
                const modDone = mod.lessons.filter((l) => progressMap.has(l.id)).length;

                return (
                  <details
                    key={`${selectedStage.id}-${lessonFilter}-${mod.key}`}
                    open={shouldOpen}
                    className={`hsk-module overflow-hidden rounded-xl border border-border bg-card ${
                      mIdx >= 8 ? 'deferred-card' : ''
                    }`}
                  >
                    <summary className="flex cursor-pointer items-center gap-3 px-4 py-3.5 select-none hover:bg-muted/35">
                      <span className="min-w-7 shrink-0 whitespace-nowrap font-mono text-xs font-bold tabular-nums text-zh">
                        {mod.moduleIndex === 14 ? 'PL' : mod.partLabel ? `${mod.partLabel} · M${mod.moduleIndex}` : `M${mod.moduleIndex}`}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-bold text-foreground">
                        {mod.title}
                      </span>
                      <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                        {modDone > 0 ? `${modDone}/` : ''}
                        {mod.lessons.length} bài
                      </span>
                    </summary>

                    <div className="divide-y divide-border-subtle border-t border-border">
                      {mod.lessons.map((lesson, lIdx) => {
                        const st = computeLessonStats(lesson, srsMap, progressMap);
                        const isNext = nextLesson?.id === lesson.id;

                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => onActiveLessonChange(lesson.id)}
                            className={`group flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
                              isNext ? 'bg-zh-soft/40' : ''
                            }`}
                          >
                            <span className="w-7 shrink-0 text-center text-xs font-medium tabular-nums text-muted-foreground">
                              {lIdx + 1}
                            </span>

                            <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground group-hover:text-zh">
                              {stripLessonPrefix(lesson.title)}
                            </span>

                            <div className="flex shrink-0 items-center gap-3 text-xs tabular-nums">
                              {st.mappedVocab > 0 && (
                                <span className="hidden font-medium text-ja sm:inline">
                                  {st.mappedVocab} JLPT
                                </span>
                              )}
                              {st.completed ? (
                                <CheckCircle2 className="size-4 text-ok" aria-label="Đã hoàn thành" />
                              ) : isNext ? (
                                <span className="text-xs font-bold text-zh">Tiếp theo</span>
                              ) : (
                                <ChevronRight className="size-4 text-muted-foreground/45 transition-colors group-hover:text-foreground" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </details>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
