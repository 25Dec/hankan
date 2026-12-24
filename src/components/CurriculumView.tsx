'use client';

import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Flame,
  GraduationCap,
  ArrowRight,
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
  pickNextLesson,
} from '@/lib/curriculum';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
  onCompleteLesson,
  onGoSrs,
}: CurriculumViewProps) {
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
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);

  const stageStatsList = useMemo(
    () => curriculum.stages.map((st) => ({ stage: st, stats: computeStageStats(st, srsMap, progressMap) })),
    [curriculum.stages, srsMap, progressMap],
  );

  const selectedStage =
    curriculum.stages.find((s) => s.id === selectedStageId) ?? curriculum.stages[0];

  const allMappingsList = useMemo(() => [...mappingMap.values()], [mappingMap]);

  const visibleLessons = useMemo(() => {
    return selectedStage.lessons.filter((l) => {
      const hasMapped =
        l.vocabItems.some((v) => v.mappingStatus === 'mapped') ||
        l.grammarItems.some((g) => g.mappingStatus === 'mapped');
      if (lessonFilter === 'mapped') return hasMapped;
      if (lessonFilter === 'unmapped') return !hasMapped;
      return true;
    });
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
        onBack={() => setActiveLessonId(null)}
        onCompleteLesson={onCompleteLesson}
        onOpenLesson={(l) => {
          setSelectedStageId(l.stage);
          setActiveLessonId(l.id);
        }}
        onGoSrs={onGoSrs}
      />
    );
  }

  const srsGoalDone = srsCards.length > 0 && dueCount === 0;
  const lessonGoalDone = completedToday >= 1;

  return (
    <div className="space-y-5">
      {/* Today's Mission Card */}
      <Card className="border-primary/20 bg-gradient-to-br from-card to-muted/35 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Flame className="size-4 text-amber-500" />
              <h1 className="text-sm font-bold tracking-tight">Lộ trình Coursera HSK 1–6 ↔ JLPT N5–N4</h1>
              <span className="text-xs text-muted-foreground">
                · {lessonProgress.length}/{curriculum.totalLessons} bài
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <span className="inline-flex items-center gap-1.5">
                {lessonGoalDone ? (
                  <CheckCircle2 className="size-3.5 text-emerald-500" />
                ) : (
                  <Circle className="size-3.5 text-muted-foreground" />
                )}
                <span className={lessonGoalDone ? 'font-medium text-emerald-700 dark:text-emerald-400' : ''}>
                  1 bài mới ({completedToday} xong hôm nay)
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                {srsGoalDone ? (
                  <CheckCircle2 className="size-3.5 text-emerald-500" />
                ) : (
                  <Circle className="size-3.5 text-muted-foreground" />
                )}
                <span className={srsGoalDone ? 'font-medium text-emerald-700 dark:text-emerald-400' : ''}>
                  {srsCards.length === 0
                    ? 'Ôn SRS (tự nạp khi xong bài đầu)'
                    : dueCount === 0
                      ? 'Đã ôn hết thẻ SRS hôm nay'
                      : `${dueCount} thẻ SRS đến hạn`}
                </span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {dueCount > 0 && (
              <Button type="button" variant="outline" size="sm" onClick={onGoSrs}>
                Ôn SRS ({dueCount})
              </Button>
            )}
            {nextLesson && (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setSelectedStageId(nextLesson.stage);
                  setActiveLessonId(nextLesson.id);
                }}
              >
                <GraduationCap className="size-4" />
                Học tiếp: {nextLesson.hskLevel} · {nextLesson.leadChars.join('・') || nextLesson.title}
                <ArrowRight className="size-4" />
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* 6 HSK Stages Strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6" role="tablist" aria-label="Chọn cấp độ HSK">
        {stageStatsList.map(({ stage, stats }) => {
          const active = stage.id === selectedStageId;
          const pct = stats.totalLessons > 0 ? Math.round((stats.completedLessons / stats.totalLessons) * 100) : 0;
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSelectedStageId(stage.id);
                setLessonFilter('all');
              }}
              className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                active
                  ? 'border-primary bg-primary/5 ring-1 ring-primary/25'
                  : 'border-border bg-card/70 hover:border-primary/40 hover:bg-card'
              }`}
            >
              <div className="flex items-baseline justify-between gap-1">
                <span className="text-xs font-bold">{stage.title}</span>
                <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  {stats.masteredPct}%
                </span>
              </div>
              <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
                {stats.mappedVocab} map · {stats.unmappedVocab} HSK
              </div>
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
              </div>
              <div className="mt-1 text-[11px] text-muted-foreground">
                {stats.completedLessons}/{stats.totalLessons} bài
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Stage Lessons */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold">
              {selectedStage.title}: {selectedStage.subtitle}
            </h2>
            <p className="text-xs text-muted-foreground">
              Trục chính Coursera ({selectedStage.courseSlugs.join(', ')}) · Đối chiếu chọn lọc JLPT N5–N4.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {([
              ['all', 'Tất cả'],
              ['mapped', 'Có mapping JLPT'],
              ['unmapped', 'Chưa map'],
            ] as Array<[StageLessonFilter, string]>).map(([val, label]) => (
              <Button
                key={val}
                type="button"
                size="sm"
                variant={lessonFilter === val ? 'default' : 'outline'}
                className="h-7 px-2.5 text-xs"
                onClick={() => setLessonFilter(val)}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>

        {visibleLessons.length === 0 ? (
          <Card className="p-8 text-center text-xs text-muted-foreground">
            Không có bài học nào khớp bộ lọc này trong {selectedStage.title}.
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleLessons.map((lesson, idx) => {
              const st = computeLessonStats(lesson, srsMap, progressMap);
              const isNext = nextLesson?.id === lesson.id;
              const mappedGrammar = lesson.grammarItems.filter((g) => g.mappingStatus === 'mapped').length;

              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveLessonId(lesson.id)}
                  className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                    idx >= 12 ? 'deferred-card' : ''
                  } ${
                    isNext
                      ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                      : 'border-border bg-card hover:border-primary/50'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1">
                        {st.mappedVocab > 0 ? (
                          <Badge className="bg-sky-100 text-sky-800 dark:bg-sky-950/80 dark:text-sky-300">
                            {st.mappedVocab} map JLPT
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Chưa map JLPT</Badge>
                        )}
                        {lesson.extractedFromSlides && (
                          <Badge className="bg-violet-100 text-violet-800 dark:bg-violet-950/80 dark:text-violet-300 text-[10px]">
                            Slide
                          </Badge>
                        )}
                        {lesson.grammarItems.length > 0 && (
                          <Badge variant="outline" className="text-[10px]">
                            {lesson.grammarItems.length} NP{mappedGrammar > 0 ? ` (${mappedGrammar} map)` : ''}
                          </Badge>
                        )}
                      </div>
                      {st.completed ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="size-3.5" />
                          {st.progress?.quizTotal
                            ? `${st.progress.quizScore}/${st.progress.quizTotal}`
                            : 'Đã xong'}
                        </span>
                      ) : isNext ? (
                        <Badge variant="default" className="text-[10px]">Tiếp theo</Badge>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">Bài {idx + 1}</span>
                      )}
                    </div>

                    {lesson.leadChars.length > 0 && (
                      <div className="mt-3 flex items-center gap-1.5">
                        {lesson.leadChars.map((ch) => (
                          <span
                            key={ch}
                            className="inline-flex size-9 items-center justify-center rounded-lg bg-muted text-lg font-bold group-hover:text-primary"
                          >
                            {ch}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-2.5 line-clamp-2 text-sm font-semibold group-hover:text-primary">
                      {lesson.title}
                    </div>

                    <div className="mt-1 flex items-center gap-1 truncate text-[11px] text-muted-foreground">
                      <ExternalLink className="size-3 shrink-0" />
                      <span className="truncate">
                        {lesson.source.courseName} · {lesson.source.moduleTitle}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>
                        {st.totalVocab} từ ({st.unmappedVocab} chỉ HSK) · {st.inSrsCount} SRS
                      </span>
                      <span>{st.masteredPct}% thuộc</span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full bg-emerald-500 transition-all"
                        style={{ width: `${st.masteredPct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
