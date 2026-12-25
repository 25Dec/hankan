'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Languages,
  MessageSquareText,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type {
  CurriculumLesson,
  CurriculumStage,
  GrammarEntry,
  GrammarMapping,
  HskGrammarEntry,
  HskWord,
  JlptWord,
  VocabMapping,
} from '@/types/vocab';
import type { LessonProgressRecord, SrsRecord } from '@/lib/db';
import { KIND_META, type SearchIndex } from '@/lib/search';
import {
  compactVideoLabel,
  generateLessonQuiz,
  getVocabItemSrsKeys,
  isHskStructureLine,
  loadGrammarBundle,
  normalizeModuleTitle,
  previewHskGrammarLines,
  stripLessonPrefix,
  type GrammarBundle,
} from '@/lib/curriculum';
import { unmappedSrsId } from '@/lib/srs';
import { speakText } from '@/lib/text';
import { HanziStrokeLink } from '@/components/HanziStrokeLink';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

type LessonStep = 'study' | 'quiz' | 'complete';

export interface LessonViewProps {
  lesson: CurriculumLesson;
  stage: CurriculumStage;
  nextLesson: CurriculumLesson | null;
  index: SearchIndex;
  mappingMap: Map<string, VocabMapping>;
  grammarMappingMap: Map<string, GrammarMapping>;
  fallbackMappings: VocabMapping[];
  srsMap: Map<string, SrsRecord>;
  progress?: LessonProgressRecord;
  onBack: () => void;
  onToggleSrs: (mapping: Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>) => void;
  onCompleteLesson: (
    lesson: CurriculumLesson,
    srsEntries: Array<Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>>,
    quizResult?: { score: number; total: number },
  ) => Promise<{ addedSrs: number }>;
  onOpenLesson: (lesson: CurriculumLesson) => void;
  onGoSrs: () => void;
}

const GRAMMAR_KIND_META: Record<GrammarMapping['kind'], { label: string; badgeClass: string }> = {
  equivalent: {
    label: 'Tương đương',
    badgeClass: 'border-ok-border bg-ok-soft text-ok',
  },
  partial: {
    label: 'Tương đồng',
    badgeClass: 'border-ja-border bg-ja-soft text-ja',
  },
  contrast: {
    label: 'Đối chiếu',
    badgeClass: 'border-warn-border bg-warn-soft text-warn',
  },
};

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

export function LessonView({
  lesson,
  stage,
  nextLesson,
  index,
  mappingMap,
  grammarMappingMap,
  fallbackMappings,
  srsMap,
  progress,
  onBack,
  onToggleSrs,
  onCompleteLesson,
  onOpenLesson,
  onGoSrs,
}: LessonViewProps) {
  const [step, setStep] = useState<LessonStep>('study');
  const [grammarBundle, setGrammarBundle] = useState<GrammarBundle | null>(null);
  const [excludedSrsIds, setExcludedSrsIds] = useState<Set<string>>(new Set());

  const [quizSalt, setQuizSalt] = useState('0');
  const [qIdx, setQIdx] = useState(0);
  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);

  const [saving, setSaving] = useState(false);
  const [savedResult, setSavedResult] = useState<{ addedSrs: number } | null>(null);

  useEffect(() => {
    setStep('study');
    setQuizSalt('0');
    setQIdx(0);
    setSelectedOptId(null);
    setScore(0);
    setQuizCompleted(false);
    setSavedResult(null);
    setExcludedSrsIds(new Set());
  }, [lesson]);

  useEffect(() => {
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
  }, []);

  const vocabRows = useMemo(() => {
    const out: Array<{
      h: HskWord;
      mappedPairs: Array<{ m: VocabMapping; j: JlptWord }>;
      srsKeys: string[];
    }> = [];
    for (const item of lesson.vocabItems) {
      const h = index.hskMap.get(item.hskId);
      if (!h) continue;
      const mappedPairs: Array<{ m: VocabMapping; j: JlptWord }> = [];
      for (const mid of item.mappingIds) {
        const m = mappingMap.get(mid);
        const j = m ? index.jlptMap.get(m.jlptId) : undefined;
        if (m && j) mappedPairs.push({ m, j });
      }
      out.push({ h, mappedPairs, srsKeys: getVocabItemSrsKeys(item) });
    }
    return out;
  }, [lesson.vocabItems, mappingMap, index]);

  const srsEntriesToEnroll = useMemo(() => {
    const seen = new Set<string>();
    const out: Array<Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>> = [];
    for (const row of vocabRows) {
      if (row.mappedPairs.length > 0) {
        for (const { m } of row.mappedPairs) {
          if (seen.has(m.id)) continue;
          seen.add(m.id);
          out.push({ id: m.id, hskId: m.hskId, jlptId: m.jlptId });
        }
      } else {
        const uid = unmappedSrsId(row.h.id);
        if (!seen.has(uid)) {
          seen.add(uid);
          out.push({ id: uid, hskId: row.h.id, jlptId: '' });
        }
      }
    }
    return out;
  }, [vocabRows]);

  const selectedSrsEntries = useMemo(
    () => srsEntriesToEnroll.filter((e) => !srsMap.has(e.id) && !excludedSrsIds.has(e.id)),
    [srsEntriesToEnroll, srsMap, excludedSrsIds],
  );
  const newSrsCount = selectedSrsEntries.length;

  const grammarRows = useMemo(() => {
    if (!grammarBundle) return [];
    const out: Array<{
      hg: HskGrammarEntry;
      mapped: Array<{ gm: GrammarMapping; jg: GrammarEntry }>;
    }> = [];
    for (const item of lesson.grammarItems) {
      const hg = grammarBundle.hskById.get(item.hskGrammarId);
      if (!hg) continue;
      const mapped: Array<{ gm: GrammarMapping; jg: GrammarEntry }> = [];
      for (const gmId of item.grammarMappingIds) {
        const gm = grammarMappingMap.get(gmId);
        const jg = gm ? grammarBundle.jlptById.get(gm.jlptGrammarId) : undefined;
        if (gm && jg) mapped.push({ gm, jg });
      }
      out.push({ hg, mapped });
    }
    return out;
  }, [grammarBundle, lesson.grammarItems, grammarMappingMap]);

  const questions = useMemo(
    () => generateLessonQuiz(lesson, index.hskMap, index.jlptMap, mappingMap, fallbackMappings, quizSalt),
    [lesson, index, mappingMap, fallbackMappings, quizSalt],
  );

  const hasQuiz = questions.length > 0;
  const currentQ = questions[qIdx];

  function startQuiz(newSalt?: string) {
    if (!hasQuiz) return;
    if (newSalt !== undefined) setQuizSalt(newSalt);
    setQIdx(0);
    setSelectedOptId(null);
    setScore(0);
    setQuizCompleted(false);
    setStep('quiz');
  }

  function handleSelectOption(optId: string) {
    if (!currentQ || selectedOptId !== null) return;
    setSelectedOptId(optId);
    if (optId === currentQ.correctId) setScore((s) => s + 1);
  }

  function handleNextQuestion() {
    if (qIdx + 1 < questions.length) {
      setQIdx((i) => i + 1);
      setSelectedOptId(null);
    } else {
      setQuizCompleted(true);
      setStep('complete');
    }
  }

  async function handleFinalize() {
    if (saving) return;
    setSaving(true);
    try {
      const quizResult = quizCompleted ? { score, total: questions.length } : undefined;
      const res = await onCompleteLesson(lesson, selectedSrsEntries, quizResult);
      setSavedResult(res);
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    if (step !== 'quiz' || !currentQ) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (document.querySelector('[role="dialog"]')) return;
      if (selectedOptId === null) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < currentQ.options.length) {
          e.preventDefault();
          handleSelectOption(currentQ.options[idx].id);
        }
      } else if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        handleNextQuestion();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const stepsMeta: Array<{ id: LessonStep; num: number; label: string }> = hasQuiz
    ? [
        { id: 'study', num: 1, label: 'Khám phá' },
        { id: 'quiz', num: 2, label: 'Kiểm tra' },
        { id: 'complete', num: 3, label: 'Chốt & SRS' },
      ]
    : [
        { id: 'study', num: 1, label: 'Khám phá' },
        { id: 'complete', num: 2, label: 'Chốt bài' },
      ];

  const mappedVocabCount = vocabRows.filter((r) => r.mappedPairs.length > 0).length;
  const unmappedVocabCount = vocabRows.length - mappedVocabCount;

  return (
    <div className="space-y-6">
      {/* Ruled Lesson Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-start gap-2.5">
          <Button type="button" variant="outline" size="icon" onClick={onBack} aria-label="Quay lại Lộ trình">
            <ArrowLeft className="size-4" />
          </Button>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="zh">{stage.title}</Badge>
              {progress && (
                <Badge variant="ok">
                  <Check className="size-3" /> Đã xong
                </Badge>
              )}
            </div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">{stripLessonPrefix(lesson.title)}</h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
              <span>
                {lesson.source.courseName} · {normalizeModuleTitle(lesson.source.moduleTitle, lesson.source.moduleIndex)}
              </span>
              <a
                href={lesson.source.itemUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-ja hover:underline"
              >
                Mở nguồn Coursera
                <ExternalLink className="size-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 rounded-lg border border-border bg-card p-1">
          {stepsMeta.map((s) => {
            const active = step === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (s.id === 'quiz' && step !== 'quiz') startQuiz();
                  else setStep(s.id);
                }}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <span className="tabular-nums opacity-80">{s.num}.</span>
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 1: STUDY */}
      {step === 'study' && (
        <div className="space-y-8">
          {/* A. Core Hanzi / Kanji 3-script strip */}
          {lesson.hanzi.length > 0 && (
            <section className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Languages className="size-4 text-zh" />
                <h2 className="text-sm font-bold tracking-tight">Hán tự trọng tâm ({lesson.hanzi.length})</h2>
                <span className="text-xs text-muted-foreground">Bấm chữ Hán để xem thứ tự nét</span>
              </div>
              <div className="grid items-start gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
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
                      {(hz.on || hz.kun) && (
                        <p className="mt-0.5 truncate text-[11px] text-ja">
                          {[hz.on ? `On: ${hz.on}` : '', hz.kun ? `Kun: ${hz.kun}` : ''].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </Card>
                  );
                })}
              </div>
            </section>
          )}

          {/* B. Bilingual Ruled Vocabulary Sheet */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="size-4 text-zh" />
                <h2 className="text-sm font-bold tracking-tight">
                  Từ vựng {lesson.hskLevel} ({vocabRows.length} từ)
                </h2>
              </div>
              <div className="text-xs text-muted-foreground tabular-nums">
                <span className="font-semibold text-ja">{mappedVocabCount} map JLPT</span> · {unmappedVocabCount} chỉ HSK
              </div>
            </div>

            {vocabRows.length === 0 ? (
              <Card className="border-dashed p-5 text-xs text-muted-foreground">
                Bài học này tập trung vào ngữ pháp và hội thoại, không có bảng từ vựng mới tách riêng.
              </Card>
            ) : (
              <div className="overflow-hidden rounded-xl border border-border bg-card">
                <div className="hidden grid-cols-2 border-b border-border bg-muted/60 text-[11px] font-bold uppercase tracking-wider md:grid">
                  <div className="border-r border-border px-5 py-2.5 text-zh">Tiếng Trung · {lesson.hskLevel}</div>
                  <div className="px-5 py-2.5 text-ja">Tiếng Nhật · JLPT N5–N4</div>
                </div>

                <div className="divide-y divide-border">
                  {vocabRows.map(({ h, mappedPairs, srsKeys }, idx) => {
                    const inSrs = srsKeys.some((k) => srsMap.has(k));
                    const primarySrsEntry =
                      mappedPairs.length > 0
                        ? { id: mappedPairs[0].m.id, hskId: h.id, jlptId: mappedPairs[0].j.id }
                        : { id: unmappedSrsId(h.id), hskId: h.id, jlptId: '' };
                    const isFalseFriend = mappedPairs.some((p) => p.m.kind === 'false_friend');

                    return (
                      <article
                        key={h.id}
                        className={idx >= 10 ? 'deferred-card' : undefined}
                      >
                        <div className={mappedPairs.length > 0 ? 'grid grid-cols-1 md:grid-cols-2' : 'grid grid-cols-1'}>
                          {/* Chinese Column */}
                          <div
                            className={`min-w-0 space-y-1 px-5 py-4 ${
                              mappedPairs.length > 0 ? 'border-b border-border-subtle md:border-r md:border-b-0' : ''
                            }`}
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <div className="flex min-w-0 flex-wrap items-baseline gap-2">
                                <HanziStrokeLink text={h.w} className="text-[26px] font-extrabold leading-tight text-zh" />
                                {h.trad && h.trad !== h.w && (
                                  <span className="text-xs text-muted-foreground">({h.trad})</span>
                                )}
                                {mappedPairs.length === 0 && (
                                  <span className="text-[11px] font-medium text-muted-foreground">Chỉ HSK</span>
                                )}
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
                                  {inSrs ? <Check className="size-3" /> : null}
                                  {inSrs ? 'Đã SRS' : '+ SRS'}
                                </Button>
                              </div>
                            </div>
                            <div className="text-xs font-medium text-muted-foreground">{h.p}</div>
                            <p className="pt-1 text-[13px] leading-relaxed text-foreground">
                              {h.m}
                              {h.mEn ? <span className="text-muted-foreground"> ({h.mEn})</span> : null}
                            </p>
                          </div>

                          {/* Japanese Column (only shown when mapped to avoid repeating empty half-rows) */}
                          {mappedPairs.length > 0 && (
                            <div className="min-w-0 space-y-2 px-5 py-4">
                              {mappedPairs.map(({ m, j }) => {
                                const yt = j.sources[0];
                                return (
                                  <div key={m.id} className="space-y-1">
                                    <div className="flex items-baseline justify-between gap-2">
                                      <div className="flex min-w-0 flex-wrap items-baseline gap-2">
                                        <span className="text-[26px] font-extrabold leading-tight text-ja">{j.w}</span>
                                        <Badge variant="ja" className="text-[10px]">
                                          {j.level}
                                        </Badge>
                                        <Badge className={KIND_META[m.kind].badgeClass}>
                                          {m.kind === 'false_friend' && <AlertTriangle className="size-3" />}
                                          {KIND_META[m.kind].label}
                                        </Badge>
                                      </div>
                                      <Button
                                        type="button"
                                        size="icon"
                                        variant="ghost"
                                        className="size-7 shrink-0 text-ja hover:bg-ja-soft"
                                        aria-label={`Nghe tiếng Nhật ${j.w}`}
                                        onClick={() => speakText(j.w, 'ja-JP')}
                                      >
                                        <Volume2 className="size-4" />
                                      </Button>
                                    </div>
                                    <div className="text-xs font-medium text-muted-foreground">
                                      {j.r ? j.r.split(' ').slice(0, 3).join(' · ') : ''}
                                    </div>
                                    <p className="pt-1 text-[13px] leading-relaxed text-foreground">{j.m}</p>
                                    {yt && (
                                      <a
                                        href={yt.videoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex max-w-full min-w-0 items-center gap-1 pt-0.5 text-[11px] font-medium text-ja hover:underline"
                                      >
                                        <ExternalLink className="size-3 shrink-0" />
                                        <span className="min-w-0 truncate">
                                          {compactVideoLabel(yt.videoTitle, yt.minnaLesson)}
                                        </span>
                                      </a>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {(isFalseFriend || mappedPairs.some((p) => p.m.note)) && (
                          <div className="px-5 pb-3.5">
                            <div className="flex items-start gap-2 rounded-lg border border-warn-border bg-warn-soft px-3 py-2 text-xs text-warn">
                              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                              <span className="leading-relaxed">
                                {mappedPairs.find((p) => p.m.note)?.m.note ||
                                  'Cẩn thận bẫy chữ: cùng viết chữ Hán giống nhau nhưng nghĩa tiếng Trung và tiếng Nhật khác biệt.'}
                              </span>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* C. Grammar Comparison Sheet */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-ja" />
              <h2 className="text-sm font-bold tracking-tight">
                Ngữ pháp bài học ({lesson.grammarItems.length} mẫu)
              </h2>
            </div>

            {lesson.grammarItems.length === 0 ? (
              <Card className="border-dashed p-4 text-xs text-muted-foreground">
                Bài học này không có mục ngữ pháp riêng.
              </Card>
            ) : !grammarBundle ? (
              <p className="text-xs text-muted-foreground">Đang nạp ngữ pháp HSK &amp; JLPT...</p>
            ) : (
              <div className="space-y-3">
                {grammarRows.map(({ hg, mapped }) => {
                  const preview = previewHskGrammarLines(hg.c, 4);
                  const hskSrc = hg.sources[0];
                  return (
                    <div key={hg.id} className="overflow-hidden rounded-xl border border-border bg-card">
                      <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-2 md:divide-x md:divide-y-0">
                        {/* HSK Grammar Column */}
                        <div className="min-w-0 space-y-2.5 p-5">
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
                          {hg.use && <p className="text-[13px] leading-relaxed text-foreground/90">{hg.use}</p>}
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
                          {hskSrc && (
                            <a
                              href={hskSrc.itemUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex max-w-full min-w-0 items-center gap-1 text-[11px] font-medium text-ja hover:underline"
                            >
                              <ExternalLink className="size-3 shrink-0" />
                              <span className="min-w-0 truncate">Coursera: {hskSrc.lessonTitle}</span>
                            </a>
                          )}
                        </div>

                        {/* JLPT Grammar Column */}
                        <div className="min-w-0 space-y-2.5 bg-muted/15 p-5">
                          {mapped.length === 0 ? (
                            <div className="flex h-full flex-col justify-center text-xs text-muted-foreground">
                              <span className="font-semibold text-foreground/75">
                                Ngoài phạm vi đối chiếu JLPT N5–N4
                              </span>
                              <span className="mt-1 text-[11px]">
                                Mẫu ngữ pháp này được giữ nguyên trên trục học phần HSK.
                              </span>
                            </div>
                          ) : (
                            mapped.map(({ gm, jg }) => {
                              const km = GRAMMAR_KIND_META[gm.kind];
                              const yt = jg.sources[0];
                              return (
                                <div key={gm.id} className="space-y-2">
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <span className="text-sm font-bold text-ja">{jg.t}</span>
                                    <div className="flex shrink-0 items-center gap-1">
                                      <Badge className={km.badgeClass}>{km.label}</Badge>
                                      <Badge variant="ja">JLPT {jg.l}</Badge>
                                    </div>
                                  </div>
                                  {jg.syn && (
                                    <p className="rounded-md border border-ja-border bg-ja-soft px-3 py-1.5 font-mono text-xs text-foreground">
                                      {jg.syn}
                                    </p>
                                  )}
                                  {jg.ex && (
                                    <p className="whitespace-pre-line text-xs leading-relaxed text-foreground/85">{jg.ex}</p>
                                  )}
                                  {gm.note && (
                                    <div className="rounded-md border border-warn-border bg-warn-soft px-3 py-2 text-xs text-warn">
                                      {gm.note}
                                    </div>
                                  )}
                                  {yt && (
                                    <a
                                      href={yt.videoUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex max-w-full min-w-0 items-center gap-1 text-[11px] font-medium text-ja hover:underline"
                                    >
                                      <ExternalLink className="size-3 shrink-0" />
                                      <span className="min-w-0 truncate">{yt.videoTitle}</span>
                                    </a>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* D. Slide Dialogues */}
          {lesson.slideDialogues && lesson.slideDialogues.length > 0 && (
            <section className="space-y-3" aria-labelledby="slide-dialogues-heading">
              <div className="flex items-center gap-2">
                <MessageSquareText className="size-4 text-zh" />
                <h2 id="slide-dialogues-heading" className="text-sm font-bold tracking-tight">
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

          {/* E. Slide Notes & Exercises */}
          {lesson.slideNotes && lesson.slideNotes.length > 0 && (
            <section className="space-y-3" aria-labelledby="slide-notes-heading">
              <div className="flex items-center gap-2">
                <ClipboardList className="size-4 text-ja" />
                <h2 id="slide-notes-heading" className="text-sm font-bold tracking-tight">
                  Ghi chú &amp; Bài tập trên slide ({lesson.slideNotes.length})
                </h2>
              </div>
              <details open className="hsk-module rounded-xl border border-border bg-card">
                <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-xs font-semibold text-muted-foreground select-none hover:bg-muted/40">
                  <span>Xem chi tiết bài tập &amp; mẹo từ slide</span>
                </summary>
                <ul className="space-y-2 border-t border-border-subtle px-5 py-3.5 text-xs leading-relaxed text-foreground/90">
                  {lesson.slideNotes.map((note, nIdx) => (
                    <li key={nIdx} className="flex items-start gap-2.5">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-ja" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </details>
            </section>
          )}

          {/* Footer CTAs */}
          <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="text-xs text-muted-foreground">
              {hasQuiz
                ? `Xong phần khám phá? Làm nhanh ${questions.length} câu hỏi trước khi nạp vào SRS.`
                : 'Bài học ngữ pháp — bạn có thể đánh dấu hoàn thành ngay.'}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {hasQuiz ? (
                <>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setStep('complete')}>
                    Bỏ qua kiểm tra
                  </Button>
                  <Button type="button" size="sm" onClick={() => startQuiz()}>
                    Kiểm tra nhanh ({questions.length} câu)
                    <ArrowRight className="size-4" />
                  </Button>
                </>
              ) : (
                <Button type="button" size="sm" onClick={() => setStep('complete')}>
                  Chốt bài học
                  <ArrowRight className="size-4" />
                </Button>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* STEP 2: QUICK QUIZ */}
      {step === 'quiz' && currentQ && (
        <Card className="mx-auto max-w-2xl p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tabular-nums text-muted-foreground">
              Câu {qIdx + 1} / {questions.length} · Đúng {score}
            </span>
            <Button type="button" variant="ghost" size="sm" onClick={() => setStep('complete')}>
              Bỏ qua bài test
            </Button>
          </div>

          <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-zh transition-all"
              style={{ width: `${((qIdx + (selectedOptId ? 1 : 0)) / questions.length) * 100}%` }}
            />
          </div>

          <div className="mb-5 rounded-xl border border-border-subtle bg-muted/40 p-5 text-center">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              {currentQ.kind === 'false_friend' && <AlertTriangle className="size-3.5 text-warn" />}
              <span>{currentQ.promptLabel}</span>
            </div>
            <div className="mt-2 flex items-center justify-center gap-2">
              <span className={`text-3xl font-extrabold tracking-tight ${currentQ.speakLang === 'ja-JP' ? 'text-ja' : 'text-zh'}`}>
                {currentQ.promptMain}
              </span>
              {currentQ.speakText && currentQ.speakLang && (
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-8"
                  aria-label="Nghe phát âm"
                  onClick={() => speakText(currentQ.speakText!, currentQ.speakLang!)}
                >
                  <Volume2 className="size-4" />
                </Button>
              )}
            </div>
            {currentQ.promptSub && (
              <div className="mt-1 text-xs text-muted-foreground">{currentQ.promptSub}</div>
            )}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {currentQ.options.map((opt) => {
              const answered = selectedOptId !== null;
              const isCorrect = opt.id === currentQ.correctId;
              const isPicked = opt.id === selectedOptId;
              let cls = 'border-border bg-card hover:border-primary/60 hover:bg-muted/40';
              if (answered) {
                if (isCorrect) cls = 'border-ok bg-ok-soft text-ok';
                else if (isPicked) cls = 'border-zh bg-zh-soft text-zh';
                else cls = 'border-border-subtle bg-card opacity-55';
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelectOption(opt.id)}
                  className={`rounded-lg border p-3.5 text-left transition-colors ${cls}`}
                >
                  <div className="text-sm font-bold">{opt.label}</div>
                  {opt.sub && <div className="mt-0.5 text-xs text-muted-foreground">{opt.sub}</div>}
                </button>
              );
            })}
          </div>

          {selectedOptId !== null && (
            <div className="mt-4 space-y-3">
              <div className="rounded-lg border border-border-subtle bg-muted/50 p-3 text-xs leading-relaxed">
                {currentQ.explanation}
              </div>
              <div className="flex justify-end">
                <Button type="button" size="sm" onClick={handleNextQuestion}>
                  {qIdx + 1 < questions.length ? 'Câu tiếp theo' : 'Xem kết quả & Chốt bài'}
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* STEP 3: COMPLETE & ADD TO SRS */}
      {step === 'complete' && (
        <Card className="mx-auto max-w-xl p-6 text-center">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full border border-ok-border bg-ok-soft text-ok">
            <CheckCircle2 className="size-6" />
          </div>
          <h2 className="text-lg font-extrabold tracking-tight">
            {savedResult ? 'Đã hoàn thành bài học!' : 'Chốt bài & Nạp vào kho SRS'}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {!hasQuiz
              ? 'Bài học ngữ pháp — bấm xác nhận để lưu tiến độ.'
              : quizCompleted
                ? `Kết quả kiểm tra nhanh: ${score} / ${questions.length} câu đúng.`
                : 'Bạn đã bỏ qua phần kiểm tra nhanh — vẫn có thể chốt bài và nạp từ vựng vào SRS ngay.'}
          </p>

          <div className="my-5 grid grid-cols-2 divide-x divide-border overflow-hidden rounded-lg border border-border text-left">
            <div className="bg-muted/30 p-3.5">
              <div className="text-[11px] font-medium text-muted-foreground">Từ vựng trong bài</div>
              <div className="mt-0.5 text-lg font-extrabold tabular-nums">
                {vocabRows.length} từ{' '}
                <span className="text-xs font-medium text-ja">({mappedVocabCount} map)</span>
              </div>
            </div>
            <div className="bg-muted/30 p-3.5">
              <div className="text-[11px] font-medium text-muted-foreground">
                {savedResult ? 'Vừa nạp thêm vào SRS' : 'Thẻ mới sẽ nạp SRS'}
              </div>
              <div className="mt-0.5 text-lg font-extrabold tabular-nums text-ok">
                {savedResult ? `+${savedResult.addedSrs} thẻ` : `+${newSrsCount} thẻ`}
              </div>
            </div>
          </div>

            {!savedResult && srsEntriesToEnroll.some((e) => !srsMap.has(e.id)) && (
              <div className="mb-5 space-y-2 rounded-lg border border-border bg-muted/20 p-3 text-left">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-foreground">Chọn từ nạp vào SRS</span>
                  <div className="flex items-center gap-2 text-[11px]">
                    <button
                      type="button"
                      className="text-ja hover:underline"
                      onClick={() =>
                        setExcludedSrsIds(
                          new Set(srsEntriesToEnroll.filter((e) => !e.jlptId).map((e) => e.id)),
                        )
                      }
                    >
                      Chỉ từ có JLPT
                    </button>
                    <button
                      type="button"
                      className="text-muted-foreground hover:underline"
                      onClick={() => setExcludedSrsIds(new Set())}
                    >
                      Chọn hết
                    </button>
                    <button
                      type="button"
                      className="text-muted-foreground hover:underline"
                      onClick={() => setExcludedSrsIds(new Set(srsEntriesToEnroll.map((e) => e.id)))}
                    >
                      Bỏ chọn
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {srsEntriesToEnroll
                    .filter((e) => !srsMap.has(e.id))
                    .map((entry) => {
                      const h = index.hskMap.get(entry.hskId);
                      if (!h) return null;
                      const checked = !excludedSrsIds.has(entry.id);
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          aria-pressed={checked}
                          onClick={() =>
                            setExcludedSrsIds((prev) => {
                              const next = new Set(prev);
                              if (next.has(entry.id)) next.delete(entry.id);
                              else next.add(entry.id);
                              return next;
                            })
                          }
                          className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
                            checked
                              ? entry.jlptId
                                ? 'border-ja-border bg-ja-soft text-ja'
                                : 'border-zh-border bg-zh-soft text-zh'
                              : 'border-border bg-card text-muted-foreground line-through opacity-60'
                          }`}
                        >
                          {h.w}
                        </button>
                      );
                    })}
                </div>
              </div>
            )}

          {!savedResult ? (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {hasQuiz && (
                <Button type="button" variant="outline" size="sm" onClick={() => startQuiz(String(Date.now()))}>
                  <RotateCcw className="size-3.5" />
                  Làm lại kiểm tra
                </Button>
              )}
              <Button type="button" disabled={saving} onClick={() => void handleFinalize()}>
                {saving
                  ? 'Đang lưu...'
                  : newSrsCount > 0
                    ? `Hoàn thành & Nạp ${newSrsCount} thẻ vào SRS`
                    : 'Đánh dấu hoàn thành bài'}
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {srsEntriesToEnroll.length > 0 && (
                <Button type="button" variant="outline" size="sm" onClick={onGoSrs}>
                  Ôn tập SRS ngay
                </Button>
              )}
              {nextLesson ? (
                <Button
                  type="button"
                  size="sm"
                  className="max-w-xs"
                  onClick={() => onOpenLesson(nextLesson)}
                >
                  <span className="truncate">Bài tiếp: {stripLessonPrefix(nextLesson.title)}</span>
                  <ArrowRight className="size-4 shrink-0" />
                </Button>
              ) : (
                <Button type="button" size="sm" onClick={onBack}>
                  Quay lại Lộ trình
                </Button>
              )}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
