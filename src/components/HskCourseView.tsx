'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Plus,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type {
  CurriculumDataset,
  CurriculumLesson,
  CurriculumStageId,
  GrammarEntry,
  GrammarMapping,
  HskGrammarEntry,
  HskWord,
  VocabMapping,
} from '@/types/vocab';
import type { LessonProgressRecord } from '@/lib/db';
import type { SearchIndex } from '@/lib/search';
import {
  getVocabItemSrsKeys,
  groupStageByModules,
  loadGrammarBundle,
  splitLessonTitle,
  stripLessonPrefix,
  type CurriculumModuleGroup,
  type GrammarBundle,
} from '@/lib/curriculum';
import { unmappedSrsId } from '@/lib/srs';
import { speakText, stripDiacritics } from '@/lib/text';
import { HanziStrokeLink } from '@/components/HanziStrokeLink';
import {
  HanziFocusSection,
  HskGrammarContent,
  SlideDialoguesSection,
} from '@/components/HskLessonSections';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export interface HskCourseViewProps {
  curriculum: CurriculumDataset;
  index: SearchIndex;
  mappingMap: Map<string, VocabMapping>;
  grammarMappingMap: Map<string, GrammarMapping>;
  lessonProgress: LessonProgressRecord[];
  srsIds: Set<string>;
  activeLessonId: string | null;
  onActiveLessonChange: (id: string | null) => void;
  onToggleSrs: (mapping: Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>) => void;
}

function moduleBadgeText(mod: CurriculumModuleGroup): string {
  const code = mod.moduleIndex === 14 ? 'Phụ lục' : `M${mod.moduleIndex}`;
  return mod.partLabel ? `${mod.partLabel} · ${code}` : code;
}

export function HskCourseView({
  curriculum,
  index,
  mappingMap,
  grammarMappingMap,
  lessonProgress,
  srsIds,
  activeLessonId,
  onActiveLessonChange,
  onToggleSrs,
}: HskCourseViewProps) {
  const baseId = useId();
  const tablistRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [selectedStageId, setSelectedStageId] = useState<CurriculumStageId>(1);
  const [query, setQuery] = useState('');
  const setActiveLessonId = onActiveLessonChange;
  const [openModules, setOpenModules] = useState<Set<string>>(() => {
    const firstMod = groupStageByModules(curriculum.stages[0])[0];
    return firstMod ? new Set([firstMod.key]) : new Set();
  });

  const [grammarBundle, setGrammarBundle] = useState<GrammarBundle | null>(null);

  const progressIds = useMemo(
    () => new Set(lessonProgress.map((p) => p.lessonId)),
    [lessonProgress],
  );

  const modulesByStage = useMemo(() => {
    const m = new Map<CurriculumStageId, CurriculumModuleGroup[]>();
    for (const st of curriculum.stages) m.set(st.id, groupStageByModules(st));
    return m;
  }, [curriculum.stages]);

  const selectedStage =
    curriculum.stages.find((s) => s.id === selectedStageId) ?? curriculum.stages[0];
  const stageModules = modulesByStage.get(selectedStage.id) ?? [];

  const normQuery = useMemo(() => stripDiacritics(query.trim().toLowerCase()), [query]);

  const filteredModules = useMemo(() => {
    if (!normQuery) return stageModules;
    const out: CurriculumModuleGroup[] = [];
    for (const mod of stageModules) {
      const modMatch = stripDiacritics(`${mod.partLabel ?? ''} ${mod.title}`.toLowerCase()).includes(normQuery);
      if (modMatch) {
        out.push(mod);
        continue;
      }
      const matchingLessons = mod.lessons.filter((l) => {
        const hay = `${l.title} ${l.leadChars.join(' ')} ${l.vocabItems
          .map((v) => {
            const w = index.hskMap.get(v.hskId);
            return w ? `${w.w} ${w.p} ${w.m}` : '';
          })
          .join(' ')}`;
        return stripDiacritics(hay.toLowerCase()).includes(normQuery);
      });
      if (matchingLessons.length > 0) {
        out.push({
          ...mod,
          lessons: matchingLessons,
          vocabCount: matchingLessons.reduce((a, l) => a + l.vocabItems.length, 0),
          grammarCount: matchingLessons.reduce((a, l) => a + l.grammarItems.length, 0),
        });
      }
    }
    return out;
  }, [stageModules, normQuery, index.hskMap]);

  const activeLessonCtx = useMemo(() => {
    if (!activeLessonId) return null;
    for (const st of curriculum.stages) {
      const idx = st.lessons.findIndex((l) => l.id === activeLessonId);
      if (idx !== -1) {
        const lesson = st.lessons[idx];
        const mods = modulesByStage.get(st.id) ?? [];
        const mod = mods.find(
          (g) => g.courseSlug === lesson.source.courseSlug && g.moduleIndex === lesson.source.moduleIndex,
        );
        return {
          stage: st,
          module: mod,
          lesson,
          prevLesson: st.lessons[idx - 1] ?? null,
          nextLesson: st.lessons[idx + 1] ?? null,
        };
      }
    }
    return null;
  }, [activeLessonId, curriculum.stages, modulesByStage]);

  useEffect(() => {
    if (activeLessonCtx) return;
    const scroller = tablistRef.current;
    if (!scroller || typeof CSS === 'undefined' || CSS.supports('animation-timeline', 'scroll()')) {
      return;
    }
    const first = scroller.firstElementChild;
    const last = scroller.lastElementChild;
    if (!first || !last) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, intersectionRatio } of entries) {
          scroller.classList.toggle(
            target === first ? 'more-start' : 'more-end',
            intersectionRatio < 1,
          );
        }
      },
      { root: scroller, threshold: 1, rootMargin: '1px' },
    );
    observer.observe(first);
    observer.observe(last);
    return () => observer.disconnect();
  }, [activeLessonCtx]);

  useEffect(() => {
    if (!activeLessonCtx) return;
    setSelectedStageId(activeLessonCtx.stage.id);
    window.scrollTo({ top: 0 });
    let active = true;
    loadGrammarBundle()
      .then((b) => {
        if (active) setGrammarBundle(b);
      })
      .catch(() => {
        // Grammar section handles missing bundle gracefully
      });
    return () => {
      active = false;
    };
  }, [activeLessonCtx]);

  function selectStage(stageId: CurriculumStageId, focusTab = false) {
    setSelectedStageId(stageId);
    setQuery('');
    const mods = modulesByStage.get(stageId) ?? [];
    setOpenModules(mods[0] ? new Set([mods[0].key]) : new Set());

    const idx = curriculum.stages.findIndex((s) => s.id === stageId);
    const tabEl = tabRefs.current[idx];
    if (tabEl) {
      if (focusTab) tabEl.focus();
      try {
        tabEl.scrollIntoView({
          block: 'nearest',
          inline: 'nearest',
          container: 'nearest',
        } as ScrollIntoViewOptions);
      } catch {
        tabEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
  }

  function handleTabKeyDown(e: React.KeyboardEvent, idx: number) {
    const count = curriculum.stages.length;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    selectStage(curriculum.stages[nextIdx].id, true);
  }

  const allVisibleOpen =
    filteredModules.length > 0 && filteredModules.every((m) => openModules.has(m.key));

  function handleToggleAllModules() {
    if (allVisibleOpen) {
      setOpenModules((prev) => {
        const next = new Set(prev);
        for (const m of filteredModules) next.delete(m.key);
        return next;
      });
    } else {
      setOpenModules((prev) => {
        const next = new Set(prev);
        for (const m of filteredModules) next.add(m.key);
        return next;
      });
    }
  }

  function handleModuleToggle(key: string, isOpen: boolean) {
    setOpenModules((prev) => {
      if (prev.has(key) === isOpen) return prev;
      const next = new Set(prev);
      if (isOpen) next.add(key);
      else next.delete(key);
      return next;
    });
  }

  // ── Pure HSK Lesson Reader ──
  if (activeLessonCtx) {
    const { stage, module: mod, lesson, prevLesson, nextLesson } = activeLessonCtx;
    const isCompleted = progressIds.has(lesson.id);
    const vocabRows = lesson.vocabItems
      .map((item) => {
        const h = index.hskMap.get(item.hskId);
        return h ? { h, item } : null;
      })
      .filter((row): row is { h: HskWord; item: (typeof lesson.vocabItems)[number] } => Boolean(row));

    const grammarRows: Array<{
      hg: HskGrammarEntry;
      n3Matches: Array<{ gm: GrammarMapping; jg: GrammarEntry }>;
    }> = grammarBundle
      ? lesson.grammarItems
          .map((item) => {
            const hg = grammarBundle.hskById.get(item.hskGrammarId);
            if (!hg) return null;
            const n3Matches = item.grammarMappingIds
              .map((gmId) => {
                const gm = grammarMappingMap.get(gmId);
                const jg = gm ? grammarBundle.jlptById.get(gm.jlptGrammarId) : undefined;
                return gm && jg && jg.l === 'N3' ? { gm, jg } : null;
              })
              .filter((x): x is { gm: GrammarMapping; jg: GrammarEntry } => Boolean(x));
            return { hg, n3Matches };
          })
          .filter((x): x is { hg: HskGrammarEntry; n3Matches: Array<{ gm: GrammarMapping; jg: GrammarEntry }> } => Boolean(x))
      : [];

    const titleParts = splitLessonTitle(lesson.title);

    return (
      <div className="space-y-6">
        <header className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setActiveLessonId(null)}
              aria-label={`Quay lại danh sách module ${stage.title}`}
              className="mt-0.5 shrink-0"
            >
              <ArrowLeft className="size-4" />
            </Button>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                  {titleParts.main}
                </h1>
                {titleParts.sub && (
                  <span className="text-sm font-normal text-muted-foreground">
                    {titleParts.sub}
                  </span>
                )}
                {isCompleted && (
                  <Badge variant="ok" className="self-center">
                    <Check className="size-3" /> Đã học
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground tabular-nums">
                <span className="font-semibold text-zh">{stage.title}</span>
                {mod && (
                  <>
                    <span className="text-border">·</span>
                    <span className="truncate">
                      {moduleBadgeText(mod)} · {mod.title}
                    </span>
                  </>
                )}
                <span className="text-border">·</span>
                <span>
                  {vocabRows.length} từ · {lesson.grammarItems.length} ngữ pháp
                  {lesson.slideDialogues?.length ? ` · ${lesson.slideDialogues.length} hội thoại` : ''}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!prevLesson}
              onClick={() => prevLesson && setActiveLessonId(prevLesson.id)}
            >
              <ArrowLeft className="size-3.5" />
              Bài trước
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!nextLesson}
              onClick={() => nextLesson && setActiveLessonId(nextLesson.id)}
            >
              Bài tiếp
              <ArrowRight className="size-3.5" />
            </Button>
          </div>
        </header>

        {/* Hán tự trọng tâm */}
        <HanziFocusSection hanzi={lesson.hanzi} headingId={`${baseId}-hanzi`} />

        {/* Từ vựng — Clean 2-column ruled sheet */}
        <section className="space-y-3" aria-labelledby={`${baseId}-vocab`}>
          <div className="flex items-center gap-2">
            <BookOpen className="size-4 text-zh" />
            <h2 id={`${baseId}-vocab`} className="text-sm font-bold tracking-tight">
              Từ vựng {lesson.hskLevel} ({vocabRows.length} từ)
            </h2>
          </div>

          {vocabRows.length === 0 ? (
            <Card className="border-dashed p-5 text-xs text-muted-foreground">
              Bài học này tập trung ôn tập ngữ pháp và hội thoại, không có từ mới tách riêng.
            </Card>
          ) : (
            <div className="grid gap-2.5 md:grid-cols-2">
              {vocabRows.map(({ h, item }, idx) => {
                const primaryMapping = item.mappingIds
                  .map((mid) => mappingMap.get(mid))
                  .find((m): m is VocabMapping => Boolean(m && index.jlptMap.has(m.jlptId)));
                const srsKeys = getVocabItemSrsKeys(item);
                const inSrs = srsKeys.some((k) => srsIds.has(k));
                const primarySrsEntry = primaryMapping
                  ? { id: primaryMapping.id, hskId: primaryMapping.hskId, jlptId: primaryMapping.jlptId }
                  : { id: unmappedSrsId(h.id), hskId: h.id, jlptId: '' };
                const displayP = item.lessonP ?? h.p;
                const displayM = item.lessonM ?? h.m;
                const displayMEn = item.lessonM ? item.lessonMEn : h.mEn;
                return (
                  <article
                    key={h.id}
                    className={`rounded-xl border border-border bg-card p-4 ${
                      idx >= 12 ? 'deferred-card' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <HanziStrokeLink text={h.w} className="text-[26px] font-extrabold leading-tight text-zh" />
                          {h.trad && h.trad !== h.w && (
                            <span className="text-xs text-muted-foreground">({h.trad})</span>
                          )}
                        </div>
                        <div className="text-xs font-medium text-muted-foreground">{displayP}</div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="size-7 text-zh hover:bg-zh-soft"
                          aria-label={`Nghe tiếng Trung ${h.w}`}
                          onClick={() => speakText(h.w, 'zh-CN')}
                        >
                          <Volume2 className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={inSrs ? 'secondary' : 'outline'}
                          className={`h-7 px-2 text-[11px] ${inSrs ? 'border border-ok-border bg-ok-soft text-ok' : ''}`}
                          onClick={() => onToggleSrs(primarySrsEntry)}
                        >
                          {inSrs ? <Check className="size-3" /> : <Plus className="size-3" />}
                          SRS
                        </Button>
                      </div>
                    </div>
                    <p className="mt-2 border-t border-border-subtle pt-2 text-[13px] leading-relaxed text-foreground">
                      {displayM}
                      {displayMEn ? <span className="text-muted-foreground"> ({displayMEn})</span> : null}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Ngữ pháp */}
        <section className="space-y-3" aria-labelledby={`${baseId}-grammar`}>
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-zh" />
            <h2 id={`${baseId}-grammar`} className="text-sm font-bold tracking-tight">
              Ngữ pháp bài học ({lesson.grammarItems.length} mẫu)
            </h2>
          </div>

          {lesson.grammarItems.length === 0 ? (
            <Card className="border-dashed p-4 text-xs text-muted-foreground">
              Bài học này không có mục ngữ pháp riêng.
            </Card>
          ) : !grammarBundle ? (
            <p className="text-xs text-muted-foreground">Đang nạp ngữ pháp {lesson.hskLevel}...</p>
          ) : (
            <div className="space-y-3">
              {grammarRows.map(({ hg, n3Matches }) => (
                <Card key={hg.id} className="p-5">
                  <HskGrammarContent
                    entry={hg}
                    showSourceLink={false}
                    extraBadges={
                      n3Matches.length > 0 ? <Badge variant="ja">JLPT N3</Badge> : undefined
                    }
                  />
                  {n3Matches.length > 0 && (
                    <div className="mt-3 space-y-1.5 border-t border-border-subtle pt-3">
                      {n3Matches.map(({ gm, jg }) => (
                        <div
                          key={gm.id}
                          className="rounded-md border border-ja-border bg-ja-soft/60 px-3 py-2 text-xs"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="font-bold text-ja">↔ {jg.t}</span>
                            {jg.syn && (
                              <span className="font-mono text-[11px] text-foreground/80">
                                {jg.syn.split('\n')[0]}
                              </span>
                            )}
                          </div>
                          {gm.note && <p className="mt-0.5 text-foreground/85">{gm.note}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Hội thoại */}
        <SlideDialoguesSection dialogues={lesson.slideDialogues} headingId={`${baseId}-dialogues`} />

        {/* Bottom Prev / Next bar */}
        <Card className="flex flex-wrap items-center justify-between gap-2 p-3.5">
          <Button type="button" variant="ghost" size="sm" onClick={() => setActiveLessonId(null)}>
            <ArrowLeft className="size-3.5" />
            Danh sách module {stage.title}
          </Button>
          <div className="flex items-center gap-2">
            {prevLesson && (
              <Button type="button" variant="outline" size="sm" onClick={() => setActiveLessonId(prevLesson.id)}>
                <ArrowLeft className="size-3.5" />
                Bài trước
              </Button>
            )}
            {nextLesson && (
              <Button
                type="button"
                size="sm"
                className="max-w-xs"
                onClick={() => setActiveLessonId(nextLesson.id)}
              >
                <span className="truncate">Bài tiếp: {stripLessonPrefix(nextLesson.title)}</span>
                <ArrowRight className="size-3.5 shrink-0" />
              </Button>
            )}
          </div>
        </Card>
      </div>
    );
  }

  // ── Level Tabs + Ruled Module Accordions View ──
  const stageTotalVocab = stageModules.reduce((a, m) => a + m.vocabCount, 0);
  const stageTotalGrammar = stageModules.reduce((a, m) => a + m.grammarCount, 0);
  const stageCompleted = selectedStage.lessons.filter((l) => progressIds.has(l.id)).length;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Học phần HSK</h1>
        <span className="text-xs text-muted-foreground tabular-nums">
          {curriculum.totalLessons} bài · {curriculum.totalGrammarItems} ngữ pháp
        </span>
      </header>

      {/* Quiet HSK 1–6 underline tablist matching Lộ trình */}
      <div className="flex items-center justify-between gap-3 border-b border-border">
        <div
          ref={tablistRef}
          role="tablist"
          aria-label="Chọn cấp độ HSK"
          className="hsk-tablist min-w-0 flex-1 gap-1"
        >
          {curriculum.stages.map((st, idx) => {
            const active = st.id === selectedStageId;
            return (
              <button
                key={st.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                id={`${baseId}-tab-${st.id}`}
                role="tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => selectStage(st.id, false)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`hsk-tab inline-flex items-center px-3 py-2.5 text-sm font-bold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset ${
                  active ? 'text-zh' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {st.title}
              </button>
            );
          })}
        </div>

        <span className="shrink-0 pb-1 text-xs text-muted-foreground tabular-nums whitespace-nowrap">
          {stageCompleted > 0
            ? `${stageCompleted}/${selectedStage.lessons.length} bài`
            : `${selectedStage.lessons.length} bài`}
        </span>
      </div>

      {/* Active Level Panel */}
      <div role="tabpanel" aria-labelledby={`${baseId}-tab-${selectedStage.id}`}>
        <div className="space-y-4">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground tabular-nums">
              {stageModules.length} module · {stageTotalVocab} từ · {stageTotalGrammar} ngữ pháp
            </p>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-60">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Tìm bài, từ ${selectedStage.title}...`}
                  aria-label={`Tìm kiếm trong ${selectedStage.title}`}
                  className="h-8 pl-8 pr-7 text-xs"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Xóa từ khóa tìm kiếm"
                    className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
              {filteredModules.length > 0 && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-expanded={allVisibleOpen}
                  onClick={handleToggleAllModules}
                  className="h-8 shrink-0 px-2.5 text-xs"
                >
                  {allVisibleOpen ? 'Thu gọn' : 'Mở tất cả'}
                </Button>
              )}
            </div>
          </div>

          {filteredModules.length === 0 ? (
            <Card className="border-dashed p-8 text-center text-xs text-muted-foreground">
              Không tìm thấy module hoặc bài học khớp &ldquo;{query}&rdquo; trong {selectedStage.title}.
            </Card>
          ) : (
            <section className="space-y-2.5" aria-label={`Danh sách module ${selectedStage.title}`}>
              {filteredModules.map((mod, mIdx) => {
                const isOpen = normQuery ? true : openModules.has(mod.key);
                const modCompleted = mod.lessons.filter((l) => progressIds.has(l.id)).length;
                return (
                  <details
                    key={mod.key}
                    open={isOpen}
                    onToggle={(e) => {
                      if (!normQuery) handleModuleToggle(mod.key, e.currentTarget.open);
                    }}
                    className={`hsk-module overflow-hidden rounded-xl border border-border bg-card ${
                      mIdx >= 3 ? 'deferred-card' : ''
                    }`}
                  >
                    <summary className="flex cursor-pointer flex-wrap items-center gap-x-2.5 gap-y-1 px-4 py-3.5 select-none hover:bg-muted/35">
                      <span
                        className={`min-w-7 shrink-0 whitespace-nowrap font-mono text-xs font-bold tabular-nums ${
                          mod.moduleIndex === 14 ? 'text-muted-foreground' : 'text-zh'
                        }`}
                      >
                        {moduleBadgeText(mod)}
                      </span>
                      <span className="min-w-0 flex-1 text-sm font-bold text-foreground">
                        {mod.title}
                      </span>
                      <span className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium tabular-nums text-muted-foreground">
                        <span>{mod.lessons.length} bài</span>
                        <span>· {mod.vocabCount} từ</span>
                        {mod.grammarCount > 0 && <span>· {mod.grammarCount} NP</span>}
                        {modCompleted > 0 && (
                          <span className="text-ok">· {modCompleted}/{mod.lessons.length} xong</span>
                        )}
                      </span>
                    </summary>

                    <div className="divide-y divide-border-subtle border-t border-border">
                      {mod.lessons.map((lesson: CurriculumLesson, lIdx) => {
                        const completed = progressIds.has(lesson.id);
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => setActiveLessonId(lesson.id)}
                            className={`group flex w-full flex-wrap items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-zh-soft/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
                              lIdx >= 14 ? 'deferred-card' : ''
                            }`}
                          >
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                              <span className="w-10 shrink-0 text-[11px] font-bold tabular-nums text-muted-foreground">
                                B{lIdx + 1}
                              </span>
                              <span className="truncate text-sm font-semibold text-foreground group-hover:text-zh">
                                {stripLessonPrefix(lesson.title)}
                              </span>
                            </div>

                            <div className="flex shrink-0 items-center gap-2 pl-13 text-[11px] tabular-nums sm:pl-0">
                              <span className="text-muted-foreground">
                                {lesson.vocabItems.length} từ
                                {lesson.grammarItems.length > 0 ? ` · ${lesson.grammarItems.length} NP` : ''}
                              </span>
                              {completed ? (
                                <Badge variant="ok">
                                  <Check className="size-3" /> Đã học
                                </Badge>
                              ) : (
                                <ArrowRight className="size-3.5 text-muted-foreground/50 transition-colors group-hover:text-zh" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </details>
                );
              })}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
