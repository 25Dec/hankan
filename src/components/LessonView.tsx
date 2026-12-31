'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ExternalLink,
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
  loadGrammarBundle,
  normalizeModuleTitle,
  splitLessonTitle,
  stripLessonPrefix,
  type GrammarBundle,
} from '@/lib/curriculum';
import { unmappedSrsId } from '@/lib/srs';
import { speakText } from '@/lib/text';
import { HanziStrokeLink } from '@/components/HanziStrokeLink';
import { HighlightedSentence, SentenceHighlightLegend } from '@/components/HighlightedSentence';
import {
  HanziFocusSection,
  HskGrammarContent,
  SlideDialoguesSection,
} from '@/components/HskLessonSections';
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
  nextPathStep?: { label: string; onOpen: () => void };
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
  nextPathStep,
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
    window.scrollTo({ top: 0 });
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
      lessonP?: string;
      lessonM?: string;
      lessonMEn?: string;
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
      out.push({
        h,
        lessonP: item.lessonP,
        lessonM: item.lessonM,
        lessonMEn: item.lessonMEn,
        mappedPairs,
        srsKeys: getVocabItemSrsKeys(item),
      });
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
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A' || el?.isContentEditable) return;
      if (document.querySelector('[role="dialog"]')) return;
      if (selectedOptId === null) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < currentQ.options.length) {
          e.preventDefault();
          const optId = currentQ.options[idx].id;
          setSelectedOptId(optId);
          if (optId === currentQ.correctId) setScore((s) => s + 1);
        }
      } else if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        if (qIdx + 1 < questions.length) {
          setQIdx((i) => i + 1);
          setSelectedOptId(null);
        } else {
          setQuizCompleted(true);
          setStep('complete');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, currentQ, selectedOptId, qIdx, questions.length]);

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

  const mappedVocabRows = vocabRows.filter((r) => r.mappedPairs.length > 0);
  const unmappedVocabRows = vocabRows.filter((r) => r.mappedPairs.length === 0);
  const mappedVocabCount = mappedVocabRows.length;
  const titleParts = splitLessonTitle(lesson.title);

  return (
    <div className="space-y-6">
      {/* Distilled Zero-Kicker Lesson Header */}
      <header className="flex flex-col gap-3 border-b border-border pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onBack}
            aria-label="Quay lại Lộ trình"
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
              {progress && (
                <Badge variant="ok" className="self-center">
                  <Check className="size-3" /> Đã xong
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground tabular-nums">
              <span className="font-semibold text-zh">{stage.title}</span>
              <span className="text-border">·</span>
              <span className="truncate">
                {normalizeModuleTitle(lesson.source.moduleTitle, lesson.source.moduleIndex)}
              </span>
              <span className="text-border">·</span>
              <a
                href={lesson.source.itemUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-ja hover:underline"
              >
                Coursera
                <ExternalLink className="size-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 self-start rounded-lg border border-border bg-card p-1 lg:self-center">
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
      </header>

      {/* STEP 1: STUDY */}
      {step === 'study' && (
        <div className="space-y-8">
          {/* A. Core Hanzi / Kanji 3-script strip */}
          <HanziFocusSection hanzi={lesson.hanzi} showReadings />

          {/* B. Bilingual Ruled Vocabulary Sheet */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="size-4 text-zh" />
                <h2 className="text-sm font-bold tracking-tight">
                  Từ vựng {lesson.hskLevel} ({vocabRows.length} từ)
                </h2>
              </div>
            </div>

            {vocabRows.length === 0 ? (
              <Card className="border-dashed p-5 text-xs text-muted-foreground">
                Bài học này tập trung vào ngữ pháp và hội thoại, không có bảng từ vựng mới tách riêng.
              </Card>
            ) : (
              <div className="space-y-3">
                {mappedVocabRows.length > 0 && (
                  <div className="overflow-hidden rounded-xl border border-border bg-card">
                    <div className="hidden grid-cols-2 border-b border-border bg-muted/60 text-[11px] font-bold uppercase tracking-wider md:grid">
                      <div className="border-r border-border px-5 py-2.5 text-zh">Tiếng Trung · {lesson.hskLevel}</div>
                      <div className="px-5 py-2.5 text-ja">Tiếng Nhật · JLPT N5–N2</div>
                    </div>

                    <div className="divide-y divide-border">
                      {mappedVocabRows.map(({ h, lessonP, lessonM, lessonMEn, mappedPairs, srsKeys }, idx) => {
                        const inSrs = srsKeys.some((k) => srsMap.has(k));
                        const primarySrsEntry = {
                          id: mappedPairs[0].m.id,
                          hskId: h.id,
                          jlptId: mappedPairs[0].j.id,
                        };
                        const isFalseFriend = mappedPairs.some((p) => p.m.kind === 'false_friend');
                        const displayP = lessonP ?? h.p;
                        const displayM = lessonM ?? h.m;
                        const displayMEn = lessonM ? lessonMEn : h.mEn;

                        return (
                          <article key={h.id} className={idx >= 10 ? 'deferred-card' : undefined}>
                            <div className="grid grid-cols-1 md:grid-cols-2">
                              <div className="min-w-0 space-y-1 border-b border-border-subtle px-5 py-4 md:border-r md:border-b-0">
                                <div className="flex items-baseline justify-between gap-2">
                                  <div className="flex min-w-0 flex-wrap items-baseline gap-2">
                                    <HanziStrokeLink text={h.w} className="text-[26px] font-extrabold leading-tight text-zh" />
                                    {h.trad && h.trad !== h.w && (
                                      <span className="text-xs text-muted-foreground">({h.trad})</span>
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
                                <div className="text-xs font-medium text-muted-foreground">{displayP}</div>
                                <p className="pt-1 text-[13px] leading-relaxed text-foreground">
                                  {displayM}
                                  {displayMEn ? <span className="text-muted-foreground"> ({displayMEn})</span> : null}
                                </p>
                              </div>

                              <div className="min-w-0 space-y-2 px-5 py-4">
                                {mappedPairs.map(({ m, j }) => {
                                  const yt = j.sources[0];
                                  return (
                                    <div key={m.id} className="space-y-1">
                                      <div className="flex items-baseline justify-between gap-2">
                                        <div className="flex min-w-0 flex-wrap items-baseline gap-2">
                                          <HanziStrokeLink
                                            text={j.w}
                                            lang="ja"
                                            className="text-[26px] font-extrabold leading-tight text-ja"
                                          />
                                          <Badge variant="ja" className="text-[11px]">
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
                                      <div className="text-xs font-medium text-muted-foreground">{j.r}</div>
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
                            </div>

                            {(isFalseFriend || mappedPairs.some((p) => p.m.note)) && (
                              <div className="px-5 pb-3.5">
                                <div
                                  className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                                    isFalseFriend
                                      ? 'border-warn-border bg-warn-soft text-warn'
                                      : 'border-border-subtle bg-muted/45 text-muted-foreground'
                                  }`}
                                >
                                  {isFalseFriend && <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />}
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

                {unmappedVocabRows.length > 0 && (
                  <div className="space-y-2">
                    {mappedVocabRows.length > 0 && (
                      <h3 className="text-xs font-semibold text-muted-foreground">
                        Từ chỉ có trong {lesson.hskLevel} ({unmappedVocabRows.length})
                      </h3>
                    )}
                    <div className="grid gap-2.5 md:grid-cols-2">
                      {unmappedVocabRows.map(({ h, lessonP, lessonM, lessonMEn, srsKeys }, idx) => {
                        const inSrs = srsKeys.some((k) => srsMap.has(k));
                        const primarySrsEntry = { id: unmappedSrsId(h.id), hskId: h.id, jlptId: '' };
                        const displayP = lessonP ?? h.p;
                        const displayM = lessonM ?? h.m;
                        const displayMEn = lessonM ? lessonMEn : h.mEn;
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
                                  <HanziStrokeLink text={h.w} className="text-[24px] font-extrabold leading-tight text-zh" />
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
                                  {inSrs ? <Check className="size-3" /> : null}
                                  {inSrs ? 'Đã SRS' : '+ SRS'}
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
                  </div>
                )}
              </div>
            )}
          </section>

          {/* C. Grammar Comparison Sheet */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-ja" />
                <h2 className="text-sm font-bold tracking-tight">
                  Ngữ pháp bài học ({lesson.grammarItems.length} mẫu)
                </h2>
              </div>
              {lesson.grammarItems.length > 0 && <SentenceHighlightLegend lang="zh" />}
            </div>

            {lesson.grammarItems.length === 0 ? (
              <Card className="border-dashed p-4 text-xs text-muted-foreground">
                Bài học này không có mục ngữ pháp riêng.
              </Card>
            ) : !grammarBundle ? (
              <p className="text-xs text-muted-foreground">Đang nạp ngữ pháp HSK &amp; JLPT...</p>
            ) : (
              <div className="space-y-3">
                {grammarRows.map(({ hg, mapped }) => (
                  <div key={hg.id} className="overflow-hidden rounded-xl border border-border bg-card">
                    <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-2 md:divide-x md:divide-y-0">
                      {/* HSK Grammar Column */}
                      <div className="p-5">
                        <HskGrammarContent entry={hg} showSourceLink />
                      </div>

                      {/* JLPT Grammar Column */}
                      <div className="min-w-0 space-y-2.5 bg-muted/15 p-5">
                        {mapped.length === 0 ? (
                          <div className="flex h-full flex-col justify-center text-xs text-muted-foreground">
                            <span className="font-semibold text-foreground/75">
                              Ngoài phạm vi đối chiếu JLPT N5–N2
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
                                    <HighlightedSentence text={jg.syn} lang="ja" />
                                  </p>
                                )}
                                {jg.ex && (
                                  <p className="whitespace-pre-line text-xs leading-relaxed text-foreground/85">
                                    <HighlightedSentence text={jg.ex} lang="ja" />
                                  </p>
                                )}
                                {gm.note && (
                                  <div className="rounded-md border border-warn-border bg-warn-soft px-3 py-2 text-xs text-warn">
                                    {gm.note}
                                  </div>
                                )}
                                {yt &&
                                  (yt.videoUrl ? (
                                    <a
                                      href={yt.videoUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex max-w-full min-w-0 items-center gap-1 text-[11px] font-medium text-ja hover:underline"
                                    >
                                      <ExternalLink className="size-3 shrink-0" />
                                      <span className="min-w-0 truncate">{yt.videoTitle}</span>
                                    </a>
                                  ) : (
                                    <p className="text-[11px] font-medium text-muted-foreground">
                                      {yt.videoTitle}
                                    </p>
                                  ))}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* D. Slide Dialogues */}
          <SlideDialoguesSection
            dialogues={lesson.slideDialogues}
            headingId="slide-dialogues-heading"
            keywords={lesson.vocabItems
              .map((vi) => index.hskMap.get(vi.hskId)?.w)
              .filter((w): w is string => Boolean(w))}
          />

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
              {nextPathStep ? (
                <Button
                  type="button"
                  size="sm"
                  className="max-w-xs"
                  onClick={nextPathStep.onOpen}
                >
                  <span className="truncate">Tiếp theo: {nextPathStep.label}</span>
                  <ArrowRight className="size-4 shrink-0" />
                </Button>
              ) : nextLesson ? (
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
