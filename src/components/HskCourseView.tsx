'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ClipboardList,
  Languages,
  MessageSquareText,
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
  HskGrammarEntry,
  HskWord,
  VocabMapping,
} from '@/types/vocab';
import type { LessonProgressRecord } from '@/lib/db';
import type { SearchIndex } from '@/lib/search';
import {
  groupStageByModules,
  isHskStructureLine,
  loadGrammarBundle,
  previewHskGrammarLines,
  stripLessonPrefix,
  type CurriculumModuleGroup,
  type GrammarBundle,
} from '@/lib/curriculum';
import { unmappedSrsId } from '@/lib/srs';
import { speakText, stripDiacritics } from '@/lib/text';
import { HanziStrokeLink } from '@/components/HanziStrokeLink';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export interface HskCourseViewProps {
  curriculum: CurriculumDataset;
  index: SearchIndex;
  lessonProgress: LessonProgressRecord[];
  srsIds: Set<string>;
  activeLessonId: string | null;
  onActiveLessonChange: (id: string | null) => void;
  onToggleSrs: (mapping: Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>) => void;
}

function formatHanziDiff(simp: string, trad: string, jp: string): string {
  const parts: string[] = [];
  if (trad !== simp && jp === trad) {
    parts.push(`Phồn/Nhật ${trad}`);
  } else {
    if (trad !== simp) parts.push(`Phồn ${trad}`);
    if (jp !== simp && jp !== trad) parts.push(`Nhật ${jp}`);
  }
  return parts.join(' · ');
}

function moduleBadgeText(mod: CurriculumModuleGroup): string {
  const code = mod.moduleIndex === 14 ? 'Phụ lục' : `M${mod.moduleIndex}`;
  return mod.partLabel ? `${mod.partLabel} · ${code}` : code;
}

export function HskCourseView({
  curriculum,
  index,
  lessonProgress,
  srsIds,
  activeLessonId,
  onActiveLessonChange,
  onToggleSrs,
}: HskCourseViewProps) {
  const baseId = useId();
  const tablistRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const panelRef = useRef<HTMLDivElement>(null);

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
          slideCount: matchingLessons.filter((l) => l.extractedFromSlides).length,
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
    const vocabWords: HskWord[] = lesson.vocabItems
      .map((item) => index.hskMap.get(item.hskId))
      .filter((w): w is HskWord => Boolean(w));

    const grammarRows: HskGrammarEntry[] = grammarBundle
      ? lesson.grammarItems
          .map((item) => grammarBundle.hskById.get(item.hskGrammarId))
          .filter((g): g is HskGrammarEntry => Boolean(g))
      : [];

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setActiveLessonId(null)}
              aria-label={`Quay lại danh sách module ${stage.title}`}
            >
              <ArrowLeft className="size-4" />
            </Button>
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="zh">{stage.title}</Badge>
                {mod && (
                  <Badge variant="outline">
                    {moduleBadgeText(mod)} · {mod.title}
                  </Badge>
                )}
                {lesson.extractedFromSlides && <Badge variant="secondary">Slide bài giảng</Badge>}
                {isCompleted && (
                  <Badge variant="ok">
                    <Check className="size-3" /> Đã học
                  </Badge>
                )}
              </div>
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">{lesson.title}</h1>
              <p className="text-xs text-muted-foreground tabular-nums">
                {vocabWords.length} từ vựng · {lesson.grammarItems.length} mẫu ngữ pháp
                {lesson.slideDialogues?.length ? ` · ${lesson.slideDialogues.length} hội thoại` : ''}
                {lesson.slideNotes?.length ? ` · ${lesson.slideNotes.length} ghi chú` : ''}
              </p>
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
        </div>

        {/* Hán tự trọng tâm */}
        {lesson.hanzi.length > 0 && (
          <section className="space-y-3" aria-labelledby={`${baseId}-hanzi`}>
            <div className="flex flex-wrap items-center gap-2">
              <Languages className="size-4 text-zh" />
              <h2 id={`${baseId}-hanzi`} className="text-sm font-bold tracking-tight">
                Hán tự trọng tâm ({lesson.hanzi.length})
              </h2>
              <span className="text-xs text-muted-foreground">Bấm vào chữ Hán để xem thứ tự nét</span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {lesson.hanzi.map((hz) => {
                const diff = formatHanziDiff(hz.simp, hz.trad, hz.jp);
                return (
                  <Card key={`${hz.simp}-${hz.jp}`} className="p-3.5">
                    <div className="flex min-w-0 items-baseline gap-2">
                      <HanziStrokeLink text={hz.simp} className="text-3xl font-extrabold leading-none text-zh" />
                      {diff && <span className="truncate text-[11px] text-muted-foreground">{diff}</span>}
                    </div>
                    {hz.meaning && (
                      <p className="mt-2 truncate text-xs font-medium text-foreground/90">{hz.meaning}</p>
                    )}
                  </Card>
                );
              })}
            </div>
          </section>
        )}

        {/* Từ vựng — Clean 2-column ruled sheet */}
        <section className="space-y-3" aria-labelledby={`${baseId}-vocab`}>
          <div className="flex items-center gap-2">
            <BookOpen className="size-4 text-zh" />
            <h2 id={`${baseId}-vocab`} className="text-sm font-bold tracking-tight">
              Từ vựng {lesson.hskLevel} ({vocabWords.length} từ)
            </h2>
          </div>

          {vocabWords.length === 0 ? (
            <Card className="border-dashed p-5 text-xs text-muted-foreground">
              Bài học này tập trung ôn tập ngữ pháp và hội thoại, không có từ mới tách riêng.
            </Card>
          ) : (
            <div className="grid gap-2.5 md:grid-cols-2">
              {vocabWords.map((h, idx) => {
                const uid = unmappedSrsId(h.id);
                const inSrs = srsIds.has(uid);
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
                        <div className="text-xs font-medium text-muted-foreground">{h.p}</div>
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
                          onClick={() => onToggleSrs({ id: uid, hskId: h.id, jlptId: '' })}
                        >
                          {inSrs ? <Check className="size-3" /> : <Plus className="size-3" />}
                          SRS
                        </Button>
                      </div>
                    </div>
                    <p className="mt-2 border-t border-border-subtle pt-2 text-[13px] leading-relaxed text-foreground">
                      {h.m}
                      {h.mEn ? <span className="text-muted-foreground"> ({h.mEn})</span> : null}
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
              {grammarRows.map((hg) => {
                const preview = previewHskGrammarLines(hg.c, 4);
                return (
                  <Card key={hg.id} className="space-y-2.5 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-zh">{hg.t}</h3>
                      <div className="flex shrink-0 items-center gap-1">
                        {hg.timeLabel && (
                          <Badge variant="outline" className="font-mono text-[10px]">
                            {hg.timeLabel}
                          </Badge>
                        )}
                        <Badge variant="zh">{hg.l}</Badge>
                      </div>
                    </div>
                    {hg.kw && (
                      <p className="rounded-md border border-zh-border bg-zh-soft px-3 py-1.5 font-mono text-xs text-foreground">
                        {hg.kw}
                      </p>
                    )}
                    {hg.use && <p className="max-w-[72ch] text-[13px] leading-relaxed text-foreground/90">{hg.use}</p>}
                    {hg.examples && hg.examples.length > 0 ? (
                      <ul className="space-y-2 pt-1">
                        {hg.examples.map((ex, i) => (
                          <li key={i} className="rounded-lg border border-border-subtle bg-muted/35 px-3 py-2 text-xs">
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-[13px] font-bold text-foreground">{ex.zh}</span>
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                className="size-6 shrink-0 text-zh hover:bg-zh-soft"
                                aria-label={`Nghe ví dụ ${ex.zh}`}
                                onClick={() => speakText(ex.zh, 'zh-CN')}
                              >
                                <Volume2 className="size-3.5" />
                              </Button>
                            </div>
                            {ex.p && <div className="mt-0.5 text-[11px] text-muted-foreground">{ex.p}</div>}
                            {(ex.vi || ex.en) && (
                              <div className="mt-0.5 text-xs text-foreground/85">
                                {ex.vi}
                                {ex.en && ex.vi ? (
                                  <span className="text-muted-foreground"> ({ex.en})</span>
                                ) : !ex.vi ? (
                                  ex.en
                                ) : null}
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      preview.length > 0 && (
                        <div className="space-y-1 text-xs text-muted-foreground">
                          {preview.map((line, i) => (
                            <p
                              key={i}
                              className={
                                isHskStructureLine(line)
                                  ? 'rounded-md border border-zh-border bg-zh-soft px-2.5 py-1 font-mono text-foreground'
                                  : 'leading-relaxed'
                              }
                            >
                              {line}
                            </p>
                          ))}
                        </div>
                      )
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        {/* Hội thoại */}
        {lesson.slideDialogues && lesson.slideDialogues.length > 0 && (
          <section className="space-y-3" aria-labelledby={`${baseId}-dialogues`}>
            <div className="flex items-center gap-2">
              <MessageSquareText className="size-4 text-zh" />
              <h2 id={`${baseId}-dialogues`} className="text-sm font-bold tracking-tight">
                Hội thoại ({lesson.slideDialogues.length})
              </h2>
            </div>
            <div className="space-y-2">
              {lesson.slideDialogues.map((dlg, dIdx) => (
                <details
                  key={`${dlg.title}-${dIdx}`}
                  open={dIdx === 0}
                  className="hsk-module rounded-xl border border-border bg-card"
                >
                  <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-xs font-bold select-none hover:bg-muted/40">
                    <span>{dlg.title}</span>
                    <span className="font-normal text-muted-foreground">({dlg.lines.length} câu)</span>
                    {dlg.timeLabel && (
                      <Badge variant="outline" className="ml-auto font-mono text-[10px]">
                        {dlg.timeLabel}
                      </Badge>
                    )}
                  </summary>
                  <div className="divide-y divide-border-subtle border-t border-border-subtle px-4 py-1">
                    {dlg.lines.map((line, lIdx) => (
                      <div key={lIdx} className="flex items-start gap-3 py-2.5">
                        <Badge variant="zh" className="mt-0.5 shrink-0 font-mono text-[10px]">
                          {line.speaker}
                        </Badge>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="text-sm font-bold leading-snug text-foreground">{line.zh}</div>
                          {line.p && <div className="text-xs text-muted-foreground">{line.p}</div>}
                          {(line.vi || line.en) && (
                            <div className="text-xs text-foreground/85">
                              {line.vi}
                              {line.en && line.vi ? (
                                <span className="text-muted-foreground"> ({line.en})</span>
                              ) : !line.vi ? (
                                line.en
                              ) : null}
                            </div>
                          )}
                        </div>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="size-7 shrink-0 text-zh hover:bg-zh-soft"
                          aria-label={`Nghe câu thoại ${line.zh}`}
                          onClick={() => speakText(line.zh, 'zh-CN')}
                        >
                          <Volume2 className="size-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Ghi chú */}
        {lesson.slideNotes && lesson.slideNotes.length > 0 && (
          <section className="space-y-3" aria-labelledby={`${baseId}-notes`}>
            <div className="flex items-center gap-2">
              <ClipboardList className="size-4 text-zh" />
              <h2 id={`${baseId}-notes`} className="text-sm font-bold tracking-tight">
                Ghi chú &amp; Bài tập ({lesson.slideNotes.length})
              </h2>
            </div>
            <details open className="hsk-module rounded-xl border border-border bg-card">
              <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-xs font-semibold text-muted-foreground select-none hover:bg-muted/40">
                <span>Xem chi tiết bài tập &amp; mẹo trên slide</span>
              </summary>
              <ul className="space-y-2 border-t border-border-subtle px-5 py-3.5 text-xs leading-relaxed text-foreground/90">
                {lesson.slideNotes.map((note, nIdx) => (
                  <li key={nIdx} className="flex items-start gap-2.5">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-zh" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </details>
          </section>
        )}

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
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight">Học phần HSK 1–6</h1>
        <p className="text-sm text-muted-foreground tabular-nums">
          {curriculum.totalLessons} bài · {curriculum.totalGrammarItems} ngữ pháp theo từng cấp độ và module.
        </p>
      </div>

      {/* Single-row scrollable HSK level tablist */}
      <div className="border-b border-border">
        <div
          ref={tablistRef}
          role="tablist"
          aria-label="Chọn cấp độ HSK"
          className="hsk-tablist gap-1"
        >
          {curriculum.stages.map((st, idx) => {
            const active = st.id === selectedStageId;
            const modCount = modulesByStage.get(st.id)?.length ?? 0;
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
                className={`hsk-tab inline-flex items-center gap-1.5 px-2.5 py-2.5 text-[13px] font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset ${
                  active ? 'text-zh' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <span>{st.title}</span>
                <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
                  {modCount} mod · {st.lessons.length} bài
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Level Panel */}
      <div ref={panelRef} role="tabpanel" aria-labelledby={`${baseId}-tab-${selectedStage.id}`}>
        <div className="space-y-4">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground tabular-nums">
              {stageModules.length} module · {selectedStage.lessons.length} bài · {stageTotalVocab} từ ·{' '}
              {stageTotalGrammar} ngữ pháp
              {stageCompleted > 0 && (
                <span className="ml-2 font-semibold text-ok">({stageCompleted} đã học)</span>
              )}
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
