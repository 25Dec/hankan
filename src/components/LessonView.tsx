'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Languages,
  MessageSquareText,
  PenTool,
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
  StrokeOrderDataset,
  VocabMapping,
} from '@/types/vocab';
import type { LessonProgressRecord, SrsRecord } from '@/lib/db';
import { KIND_META, type SearchIndex } from '@/lib/search';
import {
  generateLessonQuiz,
  getVocabItemSrsKeys,
  isHskStructureLine,
  loadGrammarBundle,
  previewHskGrammarLines,
  type GrammarBundle,
} from '@/lib/curriculum';
import { loadStrokeOrderData } from '@/lib/stroke-order';
import { unmappedSrsId } from '@/lib/srs';
import { speakText } from '@/lib/text';
import { StrokeOrderViewer } from '@/components/StrokeOrderViewer';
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
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300',
  },
  partial: {
    label: 'Tương đồng một phần',
    badgeClass: 'bg-sky-100 text-sky-800 dark:bg-sky-950/80 dark:text-sky-300',
  },
  contrast: {
    label: 'Đối chiếu / Khác biệt',
    badgeClass: 'bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-300',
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
  onCompleteLesson,
  onOpenLesson,
  onGoSrs,
}: LessonViewProps) {
  const [step, setStep] = useState<LessonStep>('study');
  const [grammarBundle, setGrammarBundle] = useState<GrammarBundle | null>(null);
  const [strokeData, setStrokeData] = useState<StrokeOrderDataset | null>(null);
  const [openStrokeVocab, setOpenStrokeVocab] = useState<Set<string>>(() => {
    const first = lesson.vocabItems[0]?.hskId;
    return first ? new Set([first]) : new Set();
  });
  const [openStrokeHanzi, setOpenStrokeHanzi] = useState<string | null>(null);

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
    const first = lesson.vocabItems[0]?.hskId;
    setOpenStrokeVocab(first ? new Set([first]) : new Set());
    setOpenStrokeHanzi(null);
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
    loadStrokeOrderData()
      .then((sd) => {
        if (active) setStrokeData(sd);
      })
      .catch(() => {
        // StrokeOrderViewer handles null strokeData gracefully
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

  const newSrsCount = useMemo(
    () => srsEntriesToEnroll.filter((e) => !srsMap.has(e.id)).length,
    [srsEntriesToEnroll, srsMap],
  );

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

  function toggleVocabStroke(hskId: string) {
    setOpenStrokeVocab((prev) => {
      const next = new Set(prev);
      if (next.has(hskId)) next.delete(hskId);
      else next.add(hskId);
      return next;
    });
  }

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
      const res = await onCompleteLesson(lesson, srsEntriesToEnroll, quizResult);
      setSavedResult(res);
    } finally {
      setSaving(false);
    }
  }

  const stepsMeta: Array<{ id: LessonStep; num: number; label: string }> = hasQuiz
    ? [
        { id: 'study', num: 1, label: 'Khám phá' },
        { id: 'quiz', num: 2, label: 'Kiểm tra nhanh' },
        { id: 'complete', num: 3, label: 'Chốt bài & SRS' },
      ]
    : [
        { id: 'study', num: 1, label: 'Khám phá' },
        { id: 'complete', num: 2, label: 'Chốt bài' },
      ];

  const mappedVocabCount = vocabRows.filter((r) => r.mappedPairs.length > 0).length;
  const unmappedVocabCount = vocabRows.length - mappedVocabCount;

  return (
    <div className="space-y-5">
      {/* Compact lesson header + Coursera provenance */}
      <Card className="p-3.5 sm:p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <Button type="button" variant="ghost" size="icon" onClick={onBack} aria-label="Quay lại Lộ trình">
              <ArrowLeft className="size-4" />
            </Button>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h1 className="text-base font-bold tracking-tight sm:text-lg">{lesson.title}</h1>
                <Badge variant="outline" className="text-[10px]">
                  {stage.title}
                </Badge>
                {lesson.extractedFromSlides && (
                  <Badge className="bg-violet-100 text-[10px] text-violet-800 dark:bg-violet-950/80 dark:text-violet-300">
                    Trích từ slide video
                  </Badge>
                )}
                {progress && (
                  <Badge className="bg-emerald-600 text-[10px] text-white">
                    <Check className="size-3" /> Đã xong
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">{lesson.subtitle}</p>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                <span>
                  Coursera: <strong className="font-medium text-foreground/85">{lesson.source.courseName}</strong> ·{' '}
                  {lesson.source.moduleTitle} · {lesson.source.lessonTitle}
                </span>
                <a
                  href={lesson.source.itemUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                >
                  Mở nguồn Coursera
                  <ExternalLink className="size-3" />
                </a>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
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
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <span className="inline-flex size-4 items-center justify-center rounded-full bg-background/20 text-[10px]">
                    {s.num}
                  </span>
                  <span className="hidden sm:inline">{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* STEP 1: STUDY */}
      {step === 'study' && (
        <div className="space-y-6">
          {/* A. Core Hanzi / Kanji 3-script matrix */}
          {lesson.hanzi.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Languages className="size-4 text-primary" />
                <h2 className="text-sm font-semibold">1. Hán tự tiêu biểu ({lesson.hanzi.length})</h2>
                <span className="text-xs text-muted-foreground">Giản ↔ Phồn ↔ Nhật · Bấm để xem thứ tự nét</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {lesson.hanzi.map((hz) => {
                  const diff = formatHanziDiff(hz.simp, hz.trad, hz.jp);
                  const isOpen = openStrokeHanzi === hz.simp;
                  return (
                    <Card key={`${hz.simp}-${hz.jp}`} className="p-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="flex min-w-0 items-baseline gap-1.5">
                          <span className="text-2xl font-bold">{hz.simp}</span>
                          {diff && <span className="truncate text-[11px] text-muted-foreground">{diff}</span>}
                        </div>
                        <div className="flex items-center gap-1">
                          {hz.hv && (
                            <Badge variant="secondary" className="text-[10px] uppercase">
                              {hz.hv}
                            </Badge>
                          )}
                          <Button
                            type="button"
                            size="icon"
                            variant={isOpen ? 'default' : 'ghost'}
                            className="size-6"
                            aria-expanded={isOpen}
                            aria-label={`Thứ tự nét ${hz.simp}`}
                            onClick={() => setOpenStrokeHanzi(isOpen ? null : hz.simp)}
                          >
                            <PenTool className="size-3" />
                          </Button>
                        </div>
                      </div>
                      {hz.meaning && (
                        <p className="mt-1 truncate text-xs font-medium text-foreground/90">{hz.meaning}</p>
                      )}
                      {(hz.on || hz.kun) && (
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                          {[hz.on ? `On: ${hz.on}` : '', hz.kun ? `Kun: ${hz.kun}` : ''].filter(Boolean).join(' · ')}
                        </p>
                      )}
                      {isOpen && (
                        <div className="mt-2.5">
                          <StrokeOrderViewer word={hz.simp} strokeData={strokeData} compact />
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            </section>
          )}

          {/* B. Vocab Items (both Mapped HSK <-> JLPT & Unmapped HSK) */}
          <section className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="size-4 text-primary" />
                <h2 className="text-sm font-semibold">
                  Từ vựng Coursera {lesson.hskLevel} ({vocabRows.length} từ)
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <Badge variant="secondary">{mappedVocabCount} đã map JLPT N5–N4</Badge>
                <Badge variant="outline">{unmappedVocabCount} chưa map JLPT</Badge>
              </div>
            </div>

            {vocabRows.length === 0 ? (
              <Card className="border-dashed p-4 text-xs text-muted-foreground">
                Bài học này tập trung vào ngữ pháp và hội thoại, không có bảng từ vựng mới tách riêng.
              </Card>
            ) : (
              <div className="space-y-2.5">
                {vocabRows.map(({ h, mappedPairs, srsKeys }, idx) => {
                  const inSrs = srsKeys.some((k) => srsMap.has(k));
                  const primarySource = h.sources[0];
                  const showStroke = openStrokeVocab.has(h.id);
                  const isFalseFriend = mappedPairs.some((p) => p.m.kind === 'false_friend');

                  return (
                    <article
                      key={h.id}
                      className={`rounded-2xl border bg-card p-3.5 text-card-foreground shadow-xs ${
                        idx >= 10 ? 'deferred-card' : ''
                      } ${
                        isFalseFriend
                          ? 'border-amber-300/80 border-l-4 border-l-amber-500 dark:border-amber-800/70 dark:border-l-amber-500'
                          : 'border-border'
                      }`}
                    >
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="secondary" className="bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300">
                            {h.level}
                          </Badge>
                          {mappedPairs.length > 0 ? (
                            mappedPairs.map(({ m, j }) => (
                              <Badge key={m.id} className={KIND_META[m.kind].badgeClass}>
                                {KIND_META[m.kind].label} · JLPT {j.level}
                              </Badge>
                            ))
                          ) : (
                            <Badge variant="outline" className="text-muted-foreground">
                              Chưa map JLPT (ngoài phạm vi N5–N4)
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          {inSrs && (
                            <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                              <Check className="size-3" /> Trong SRS
                            </span>
                          )}
                          <Button
                            type="button"
                            size="sm"
                            variant={showStroke ? 'secondary' : 'outline'}
                            className="h-6 px-2 text-[11px]"
                            aria-expanded={showStroke}
                            onClick={() => toggleVocabStroke(h.id)}
                          >
                            <PenTool className="size-3" />
                            Thứ tự nét
                          </Button>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 sm:divide-x sm:divide-border">
                        {/* Left: HSK Coursera */}
                        <div className="flex flex-col gap-1 pr-1">
                          <div className="flex items-baseline gap-2">
                            <span className="text-lg font-bold tracking-tight">{h.w}</span>
                            {h.trad && h.trad !== h.w && (
                              <span className="text-xs text-muted-foreground">({h.trad})</span>
                            )}
                            <span className="text-xs text-muted-foreground">{h.p}</span>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="ml-auto size-7 shrink-0"
                              aria-label={`Nghe tiếng Trung ${h.w}`}
                              onClick={() => speakText(h.w, 'zh-CN')}
                            >
                              <Volume2 className="size-3.5" />
                            </Button>
                          </div>
                          {h.hv && <div className="text-[11px] uppercase text-muted-foreground">[{h.hv}]</div>}
                          <p className="text-xs leading-relaxed text-foreground/90">
                            {h.m}
                            {h.mEn ? <span className="text-muted-foreground"> ({h.mEn})</span> : null}
                          </p>
                          {primarySource && (
                            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                              Nguồn: {primarySource.moduleTitle} · {primarySource.lessonTitle}
                            </p>
                          )}
                        </div>

                        {/* Right: Mapped JLPT N5-N4 or Unmapped banner */}
                        <div className="flex flex-col gap-2 sm:pl-4">
                          {mappedPairs.length === 0 ? (
                            <div className="flex h-full flex-col justify-center rounded-xl border border-dashed border-border bg-muted/25 px-3 py-2.5 text-xs text-muted-foreground">
                              <span className="font-medium text-foreground/80">Chưa map JLPT (ngoài phạm vi N5–N4)</span>
                              <span className="mt-0.5 text-[11px]">
                                Giữ nguyên trên trục Coursera HSK — vẫn có thể luyện viết nét và ôn SRS.
                              </span>
                            </div>
                          ) : (
                            mappedPairs.map(({ m, j }) => {
                              const yt = j.sources[0];
                              return (
                                <div key={m.id} className="flex flex-col gap-0.5">
                                  <div className="flex items-baseline gap-2">
                                    <span className="text-lg font-bold tracking-tight">{j.w}</span>
                                    {j.r && (
                                      <span className="truncate text-xs text-muted-foreground" title={j.r}>
                                        {j.r.split(' ').slice(0, 3).join(' · ')}
                                      </span>
                                    )}
                                    <Button
                                      type="button"
                                      size="icon"
                                      variant="ghost"
                                      className="ml-auto size-7 shrink-0"
                                      aria-label={`Nghe tiếng Nhật ${j.w}`}
                                      onClick={() => speakText(j.w, 'ja-JP')}
                                    >
                                      <Volume2 className="size-3.5" />
                                    </Button>
                                  </div>
                                  {j.hv && <div className="text-[11px] uppercase text-muted-foreground">[{j.hv}]</div>}
                                  <p className="text-xs leading-relaxed text-foreground/90">{j.m}</p>
                                  {m.note && (
                                    <p className="mt-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                                      {m.note}
                                    </p>
                                  )}
                                  {yt && (
                                    <a
                                      href={yt.videoUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="mt-0.5 inline-flex items-center gap-1 truncate text-[11px] text-primary hover:underline"
                                    >
                                      <ExternalLink className="size-3 shrink-0" />
                                      <span className="truncate">
                                        {yt.minnaLesson ? `Minna Bài ${yt.minnaLesson} · ` : ''}
                                        {yt.videoTitle}
                                      </span>
                                    </a>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      {showStroke && (
                        <div className="mt-3">
                          <StrokeOrderViewer word={h.w} strokeData={strokeData} compact />
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* C. Grammar Comparison */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              <h2 className="text-sm font-semibold">Ngữ pháp bài học ({lesson.grammarItems.length} mẫu)</h2>
            </div>

            {lesson.grammarItems.length === 0 ? (
              <Card className="border-dashed p-3.5 text-xs text-muted-foreground">
                Bài học này không có mục ngữ pháp riêng.
              </Card>
            ) : !grammarBundle ? (
              <p className="text-xs text-muted-foreground">Đang nạp ngữ pháp Coursera HSK &amp; YouTube JLPT...</p>
            ) : (
              <div className="space-y-2.5">
                {grammarRows.map(({ hg, mapped }) => {
                  const preview = previewHskGrammarLines(hg.c, 4);
                  const hskSrc = hg.sources[0];
                  return (
                    <Card key={hg.id} className="p-4">
                      <div className="grid gap-4 md:grid-cols-2 md:divide-x md:divide-border">
                        {/* HSK Grammar */}
                        <div className="space-y-1.5 pr-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-sm font-bold">{hg.t}</h3>
                            <div className="flex items-center gap-1">
                              {hg.timeLabel && (
                                <Badge variant="outline" className="font-mono text-[10px]">
                                  {hg.timeLabel}
                                </Badge>
                              )}
                              <Badge variant="secondary" className="bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300">
                                {hg.l}
                              </Badge>
                            </div>
                          </div>
                          {hg.kw && (
                            <p className="rounded-md bg-muted px-2.5 py-1 font-mono text-xs">{hg.kw}</p>
                          )}
                          {hg.use && <p className="text-xs font-medium text-foreground/90">{hg.use}</p>}
                          {hg.examples && hg.examples.length > 0 ? (
                            <ul className="space-y-1.5 pt-1">
                              {hg.examples.map((ex, i) => (
                                <li key={i} className="rounded-lg bg-muted/45 px-2.5 py-1.5 text-xs">
                                  <div className="flex items-start justify-between gap-2">
                                    <span className="font-semibold text-foreground">{ex.zh}</span>
                                    <Button
                                      type="button"
                                      size="icon"
                                      variant="ghost"
                                      className="size-6 shrink-0"
                                      aria-label={`Nghe ví dụ ${ex.zh}`}
                                      onClick={() => speakText(ex.zh, 'zh-CN')}
                                    >
                                      <Volume2 className="size-3" />
                                    </Button>
                                  </div>
                                  {ex.p && <div className="text-[11px] text-muted-foreground">{ex.p}</div>}
                                  {(ex.vi || ex.en) && (
                                    <div className="mt-0.5 text-[11px] text-foreground/85">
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
                                        ? 'rounded-md bg-muted px-2.5 py-1 font-mono text-foreground'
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
                              className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
                            >
                              <ExternalLink className="size-3" />
                              Coursera: {hskSrc.lessonTitle}
                            </a>
                          )}
                        </div>

                        {/* Linked JLPT N5-N4 Grammar or Unmapped */}
                        <div className="space-y-2 md:pl-4">
                          {mapped.length === 0 ? (
                            <div className="flex h-full flex-col justify-center rounded-xl border border-dashed border-border bg-muted/25 p-3 text-xs text-muted-foreground">
                              <span className="font-medium text-foreground/85">
                                Chưa map JLPT (ngoài phạm vi N5–N4)
                              </span>
                              <span className="mt-1 text-[11px]">
                                Điểm ngữ pháp này nằm ngoài phạm vi đối chiếu của 4 playlist JLPT N5–N4.
                              </span>
                            </div>
                          ) : (
                            mapped.map(({ gm, jg }) => {
                              const km = GRAMMAR_KIND_META[gm.kind];
                              const yt = jg.sources[0];
                              return (
                                <div key={gm.id} className="space-y-1.5">
                                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                                    <span className="text-sm font-bold">{jg.t}</span>
                                    <div className="flex items-center gap-1">
                                      <Badge className={km.badgeClass}>{km.label}</Badge>
                                      <Badge variant="outline" className="text-[10px]">
                                        JLPT {jg.l}
                                      </Badge>
                                    </div>
                                  </div>
                                  {jg.syn && (
                                    <p className="rounded-md bg-muted px-2.5 py-1 font-mono text-xs">{jg.syn}</p>
                                  )}
                                  {jg.ex && (
                                    <p className="whitespace-pre-line text-xs text-muted-foreground">{jg.ex}</p>
                                  )}
                                  {gm.note && (
                                    <p className="rounded-md bg-amber-50/70 px-2.5 py-1.5 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                                      {gm.note}
                                    </p>
                                  )}
                                  {yt && (
                                    <a
                                      href={yt.videoUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
                                    >
                                      <ExternalLink className="size-3" />
                                      {yt.videoTitle}
                                    </a>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>

          {/* D. Slide Dialogues (from Coursera video lecture slides) */}
          {lesson.slideDialogues && lesson.slideDialogues.length > 0 && (
            <section className="space-y-2.5" aria-labelledby="slide-dialogues-heading">
              <div className="flex items-center gap-2">
                <MessageSquareText className="size-4 text-primary" />
                <h2 id="slide-dialogues-heading" className="text-sm font-semibold">
                  Hội thoại trong bài giảng ({lesson.slideDialogues.length})
                </h2>
              </div>
              <div className="space-y-2">
                {lesson.slideDialogues.map((dlg, dIdx) => (
                  <details
                    key={`${dlg.title}-${dIdx}`}
                    open={dIdx === 0}
                    className="group rounded-xl border border-border bg-card shadow-xs"
                  >
                    <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-xs font-semibold select-none hover:bg-muted/40">
                      <span
                        aria-hidden="true"
                        className="inline-block text-[10px] text-muted-foreground transition-transform group-open:rotate-90"
                      >
                        ▸
                      </span>
                      <span>{dlg.title}</span>
                      <span className="text-muted-foreground font-normal">({dlg.lines.length} câu)</span>
                      {dlg.timeLabel && (
                        <Badge variant="outline" className="ml-auto font-mono text-[10px]">
                          {dlg.timeLabel}
                        </Badge>
                      )}
                    </summary>
                    <div className="divide-y divide-border/70 border-t border-border/70 px-4 py-1.5">
                      {dlg.lines.map((line, lIdx) => (
                        <div key={lIdx} className="flex items-start gap-2.5 py-2.5">
                          <Badge
                            variant="secondary"
                            className="mt-0.5 shrink-0 font-mono text-[10px]"
                          >
                            {line.speaker}
                          </Badge>
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="text-sm font-semibold leading-snug text-foreground">
                              {line.zh}
                            </div>
                            {line.p && (
                              <div className="text-xs text-muted-foreground">{line.p}</div>
                            )}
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
                            className="size-7 shrink-0"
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
            <section className="space-y-2.5" aria-labelledby="slide-notes-heading">
              <div className="flex items-center gap-2">
                <ClipboardList className="size-4 text-primary" />
                <h2 id="slide-notes-heading" className="text-sm font-semibold">
                  Ghi chú &amp; Bài tập trên slide ({lesson.slideNotes.length})
                </h2>
              </div>
              <details
                open
                className="group rounded-xl border border-border bg-card shadow-xs"
              >
                <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 text-xs font-medium text-muted-foreground select-none hover:bg-muted/40">
                  <span
                    aria-hidden="true"
                    className="inline-block text-[10px] transition-transform group-open:rotate-90"
                  >
                    ▸
                  </span>
                  <span>Xem chi tiết bài tập &amp; mẹo phát âm từ slide</span>
                </summary>
                <ul className="space-y-1.5 border-t border-border/70 px-4 py-3 text-xs leading-relaxed text-foreground/90">
                  {lesson.slideNotes.map((note, nIdx) => (
                    <li key={nIdx} className="flex items-start gap-2">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary/70" />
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
            <span className="text-xs font-medium text-muted-foreground">
              Câu {qIdx + 1} / {questions.length} · Đúng {score}
            </span>
            <Button type="button" variant="ghost" size="sm" onClick={() => setStep('complete')}>
              Bỏ qua bài test
            </Button>
          </div>

          <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${((qIdx + (selectedOptId ? 1 : 0)) / questions.length) * 100}%` }}
            />
          </div>

          <div className="mb-5 rounded-xl bg-muted/40 p-4 text-center">
            <div className="text-xs font-medium text-muted-foreground">{currentQ.promptLabel}</div>
            <div className="mt-2 flex items-center justify-center gap-2">
              <span className="text-2xl font-bold tracking-tight sm:text-3xl">{currentQ.promptMain}</span>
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
              let cls =
                'border-border bg-card hover:border-primary/60 hover:bg-muted/40 text-left';
              if (answered) {
                if (isCorrect) {
                  cls =
                    'border-emerald-500 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100';
                } else if (isPicked) {
                  cls = 'border-rose-500 bg-rose-50 text-rose-950 dark:bg-rose-950/50 dark:text-rose-100';
                } else {
                  cls = 'border-border/60 bg-card opacity-60';
                }
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelectOption(opt.id)}
                  className={`rounded-xl border p-3.5 text-left transition-colors ${cls}`}
                >
                  <div className="text-sm font-semibold">{opt.label}</div>
                  {opt.sub && <div className="mt-0.5 text-xs text-muted-foreground">{opt.sub}</div>}
                </button>
              );
            })}
          </div>

          {selectedOptId !== null && (
            <div className="mt-4 space-y-3">
              <div className="rounded-lg bg-muted/60 p-3 text-xs leading-relaxed">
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
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
            <CheckCircle2 className="size-6" />
          </div>
          <h2 className="text-lg font-bold">
            {savedResult ? 'Đã hoàn thành bài học!' : 'Chốt bài & Nạp vào kho SRS'}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {!hasQuiz
              ? 'Bài học ngữ pháp Coursera — bấm xác nhận để lưu tiến độ.'
              : quizCompleted
                ? `Kết quả kiểm tra nhanh: ${score} / ${questions.length} câu đúng.`
                : 'Bạn đã bỏ qua phần kiểm tra nhanh — vẫn có thể chốt bài và nạp từ vựng vào SRS ngay.'}
          </p>

          <div className="my-5 grid grid-cols-2 gap-2.5 text-left">
            <div className="rounded-xl bg-muted/50 p-3">
              <div className="text-[11px] text-muted-foreground">Từ vựng trong bài</div>
              <div className="mt-0.5 text-lg font-bold">
                {vocabRows.length} từ{' '}
                <span className="text-xs font-normal text-muted-foreground">
                  ({mappedVocabCount} map)
                </span>
              </div>
            </div>
            <div className="rounded-xl bg-muted/50 p-3">
              <div className="text-[11px] text-muted-foreground">
                {savedResult ? 'Vừa nạp thêm vào SRS' : 'Thẻ mới sẽ nạp SRS'}
              </div>
              <div className="mt-0.5 text-lg font-bold text-emerald-600 dark:text-emerald-400">
                {savedResult ? `+${savedResult.addedSrs} thẻ` : `+${newSrsCount} thẻ`}
              </div>
            </div>
          </div>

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
                <Button type="button" size="sm" onClick={() => onOpenLesson(nextLesson)}>
                  Học bài tiếp: {nextLesson.title}
                  <ArrowRight className="size-4" />
                </Button>
              ) : (
                <Button type="button" size="sm" onClick={onBack}>
                  Quay lại bản đồ Lộ trình
                </Button>
              )}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
