'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ExternalLink,
  Plus,
  Volume2,
} from 'lucide-react';
import type {
  GrammarMapping,
  N5CourseDataset,
  VocabMapping,
} from '@/types/vocab';
import type { LessonProgressRecord, SrsRecord } from '@/lib/db';
import type { SearchIndex } from '@/lib/search';
import {
  getCachedMinnaCourse,
  loadMinnaCourse,
  type PathNode,
} from '@/lib/linear-path';
import { loadGrammarBundle, splitLessonTitle, type GrammarBundle } from '@/lib/curriculum';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { HanziStrokeLink } from '@/components/HanziStrokeLink';
import { HighlightedSentence, SentenceHighlightLegend, UsageClauseList } from '@/components/HighlightedSentence';
import { speakText } from '@/lib/text';

export interface PathJlptLessonViewProps {
  node: PathNode;
  nextNode: PathNode | null;
  index: SearchIndex;
  mappings: VocabMapping[];
  grammarMappingMap: Map<string, GrammarMapping>;
  srsMap: Map<string, SrsRecord>;
  progress?: LessonProgressRecord;
  onBack: () => void;
  onToggleSrs: (mapping: Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>) => void;
  onCompleteStep: (lessonId: string) => Promise<void>;
  onOpenNode: (node: PathNode) => void;
}

export function PathJlptLessonView({
  node,
  nextNode,
  index,
  mappings,
  grammarMappingMap,
  srsMap,
  progress,
  onBack,
  onToggleSrs,
  onCompleteStep,
  onOpenNode,
}: PathJlptLessonViewProps) {
  const stepInfo = node.jlptStep!;
  const { jlptLevel, minnaLesson, step, anchor, anchorHskLesson } = stepInfo;
  const bookNo = jlptLevel === 'N4' ? 2 : 1;

  const [course, setCourse] = useState<N5CourseDataset | null>(() =>
    getCachedMinnaCourse(jlptLevel),
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [grammarBundle, setGrammarBundle] = useState<GrammarBundle | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [node.id]);

  useEffect(() => {
    const cached = getCachedMinnaCourse(jlptLevel);
    if (cached) {
      setCourse(cached);
      setLoadError(null);
      return;
    }
    setCourse(null);
    setLoadError(null);
    let alive = true;
    loadMinnaCourse(jlptLevel)
      .then((data) => {
        if (alive) setCourse(data);
      })
      .catch((err) => {
        if (alive) setLoadError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      alive = false;
    };
  }, [jlptLevel]);

  useEffect(() => {
    if (step !== 'grammar') return;
    let alive = true;
    loadGrammarBundle()
      .then((b) => {
        if (alive) setGrammarBundle(b);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [step]);

  const mappingsByJlpt = useMemo(() => {
    const map = new Map<string, VocabMapping[]>();
    for (const m of mappings) {
      const arr = map.get(m.jlptId) ?? [];
      arr.push(m);
      map.set(m.jlptId, arr);
    }
    return map;
  }, [mappings]);

  // Reverse lookup: jg:<n5|n4>-<lesson>-<n> -> HSK Grammar entries linked to it
  const hskGrammarByJlptId = useMemo(() => {
    const map = new Map<string, Array<{ gm: GrammarMapping; hskTitle: string; hskLevel: string }>>();
    if (!grammarBundle) return map;
    for (const gm of grammarMappingMap.values()) {
      const hg = grammarBundle.hskById.get(gm.hskGrammarId);
      if (!hg) continue;
      const arr = map.get(gm.jlptGrammarId) ?? [];
      arr.push({ gm, hskTitle: hg.t, hskLevel: hg.l });
      map.set(gm.jlptGrammarId, arr);
    }
    return map;
  }, [grammarBundle, grammarMappingMap]);

  const lesson = useMemo(
    () => course?.lessons.find((l) => l.minnaLesson === minnaLesson) ?? null,
    [course, minnaLesson],
  );

  async function handleFinishAndContinue(goNext: boolean) {
    setSaving(true);
    try {
      await onCompleteStep(node.id);
      if (goNext && nextNode) {
        onOpenNode(nextNode);
      }
    } finally {
      setSaving(false);
    }
  }

  if (loadError) {
    return (
      <div className="space-y-4">
        <Button type="button" variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4" />
          Quay lại Lộ trình
        </Button>
        <div role="alert" className="rounded-xl border border-zh-border bg-zh-soft p-4 text-sm text-zh">
          Lỗi tải bài học JLPT {jlptLevel}: {loadError}
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div role="status" aria-live="polite" className="py-20 text-center text-sm text-muted-foreground">
        Đang nạp Minna {jlptLevel} · Bài {minnaLesson}...
      </div>
    );
  }

  const videoUrl = step === 'vocab' ? lesson.sources.vocab.videoUrl : lesson.sources.grammar.videoUrl;
  const isCompleted = Boolean(progress);

  return (
    <div className="space-y-6">
      {/* Distilled Zero-Kicker Lesson Header */}
      <header className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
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
                Minna {bookNo} · Bài {minnaLesson}
              </h1>
              <span className="text-sm font-semibold text-ja">
                {step === 'vocab' ? 'Từ vựng' : 'Ngữ pháp'}
              </span>
              {isCompleted && (
                <Badge variant="ok" className="self-center gap-1">
                  <CheckCircle2 className="size-3" />
                  Đã xong
                </Badge>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground tabular-nums">
              <span className="font-semibold text-ja">JLPT {jlptLevel}</span>
              <span className="text-border">·</span>
              <span>
                {step === 'vocab'
                  ? `${lesson.vocab.length} từ`
                  : `${lesson.grammar.length} ngữ pháp`}
              </span>
              <span className="text-border">·</span>
              <span>
                Sau{' '}
                <span className="font-semibold text-zh">
                  {anchorHskLesson.hskLevel} · {splitLessonTitle(anchorHskLesson.title).main}
                </span>
              </span>
              {(anchor.sharedVocab > 0 || anchor.sharedGrammar > 0) && (
                <span className="text-ja">
                  (chung {anchor.sharedVocab} từ
                  {anchor.sharedGrammar > 0 ? `, ${anchor.sharedGrammar} NP` : ''})
                </span>
              )}
            </div>
          </div>
        </div>

        <a
          href={videoUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 self-start rounded-md border border-ja-border bg-ja-soft px-3 text-xs font-semibold text-ja hover:bg-ja-soft/75 sm:self-center"
        >
          <ExternalLink className="size-3.5" />
          Mở video
        </a>
      </header>

      {/* Step Content: Vocab OR Grammar */}
      <div className="flex justify-end">
        <SentenceHighlightLegend lang="ja" />
      </div>
      {step === 'vocab' ? (
        <section className="space-y-2.5" aria-label="Danh sách từ vựng bài học">
          <div className="overflow-hidden rounded-xl border border-border bg-card divide-y divide-border-subtle">
            {lesson.vocab.map((v, idx) => {
              const linked = mappingsByJlpt.get(v.jlptId) ?? [];
              const falseFriendPair = linked.find((m) => m.kind === 'false_friend');
              return (
                <div key={`${minnaLesson}-${idx}-${v.w}`} className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2.5 gap-y-1">
                      <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                        #{v.n ?? idx + 1}
                      </span>
                      <HanziStrokeLink
                        text={v.w}
                        lang="ja"
                        className="text-2xl font-bold leading-tight text-ja"
                      />
                      {v.r && v.r !== v.w && (
                        <span className="text-sm text-muted-foreground">{v.r}</span>
                      )}
                      <button
                        type="button"
                        onClick={() => speakText(v.r || v.w, 'ja-JP')}
                        aria-label={`Phát âm ${v.w}`}
                        className="inline-flex size-8 [@media(pointer:coarse)]:size-10 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-ja"
                      >
                        <Volume2 className="size-4" />
                      </button>
                    </div>

                    {linked.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {linked.slice(0, 3).map((m) => {
                          const hsk = index.hskMap.get(m.hskId);
                          if (!hsk) return null;
                          const inSrs = srsMap.has(m.id);
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => onToggleSrs(m)}
                              aria-label={
                                inSrs
                                  ? `Gỡ ${hsk.w} - ${v.w} khỏi SRS`
                                  : `Thêm ${hsk.w} - ${v.w} vào SRS`
                              }
                              className={`inline-flex min-h-8 [@media(pointer:coarse)]:min-h-10 items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${
                                inSrs
                                  ? 'border-ok-border bg-ok-soft text-ok'
                                  : 'border-zh-border bg-zh-soft text-zh hover:bg-zh-soft/70'
                              }`}
                            >
                              <span>
                                {hsk.level}: {hsk.w}
                              </span>
                              {inSrs ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <p className="mt-1 text-sm font-medium text-foreground">{v.m}</p>
                  {v.ex && (
                    <div className="mt-2 rounded-md border border-border-subtle bg-muted/45 px-3 py-2">
                      <div className="text-[15px] font-medium leading-relaxed text-foreground">
                        <HighlightedSentence text={v.ex} lang="ja" />
                      </div>
                      {v.exVi && <div className="mt-0.5 text-xs text-muted-foreground">{v.exVi}</div>}
                    </div>
                  )}
                  {v.note && (
                    <p className="mt-1.5 text-xs text-muted-foreground">Ghi chú: {v.note}</p>
                  )}

                  {falseFriendPair && (
                    <div className="mt-2.5 flex items-start gap-2 rounded-md border border-warn-border bg-warn-soft px-3 py-2 text-xs text-warn">
                      <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                      <span>
                        <strong>Bẫy chữ:</strong>{' '}
                        {falseFriendPair.note ||
                          `Cẩn thận khác nghĩa với chữ Hán ${index.hskMap.get(falseFriendPair.hskId)?.w ?? ''}.`}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="space-y-3" aria-label="Danh sách ngữ pháp bài học">
          {lesson.grammar.map((g, idx) => {
            const jgId = `jg:${jlptLevel.toLowerCase()}-${minnaLesson}-${g.n ?? idx + 1}`;
            const linkedHsk = hskGrammarByJlptId.get(jgId) ?? [];
            return (
              <Card key={`${minnaLesson}-g-${idx}-${g.t}`} className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-bold text-ja">{g.t}</h2>
                  <Badge variant="outline" className="shrink-0 tabular-nums">
                    #{g.n ?? idx + 1}
                  </Badge>
                </div>
                <div className="mt-2.5 rounded-md border border-border-subtle bg-muted/50 px-3 py-2 font-mono text-xs font-medium text-foreground">
                  <HighlightedSentence text={g.syn} lang="ja" />
                </div>
                {g.ex && (
                  <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-foreground">
                    <HighlightedSentence text={g.ex} lang="ja" />
                  </p>
                )}
                {g.note && (
                  <div className="mt-2.5 flex items-start gap-2 rounded-md border border-warn-border bg-warn-soft px-3 py-2 text-xs text-warn">
                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                    <UsageClauseList text={g.note} className="text-xs leading-relaxed text-warn" dotClassName="bg-warn/70" />
                  </div>
                )}
                {linkedHsk.length > 0 && (
                  <div className="mt-3 space-y-1.5 border-t border-border-subtle pt-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-zh">
                      Đối chiếu ngữ pháp HSK tương ứng
                    </div>
                    {linkedHsk.slice(0, 3).map(({ gm, hskTitle, hskLevel }) => (
                      <div
                        key={gm.id}
                        className="rounded-md border border-zh-border bg-zh-soft/60 px-3 py-2 text-xs"
                      >
                        <div className="font-semibold text-zh">
                          {hskLevel} · {hskTitle}
                        </div>
                        {gm.note && (
                          <div className="mt-0.5 text-foreground/85">{gm.note}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </section>
      )}

      {/* Footer Progression CTA */}
      <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="text-xs text-muted-foreground">
          {step === 'vocab'
            ? `Xong từ vựng Bài ${minnaLesson}? Chuyển liền sang phần Ngữ pháp Bài ${minnaLesson} trên lộ trình.`
            : nextNode
              ? `Hoàn tất Bài ${minnaLesson} Minna ${jlptLevel} để quay lại nhịp học tiếp theo trên lộ trình.`
              : 'Bạn đã đến bước cuối cùng của lộ trình cốt lõi!'}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isCompleted && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={saving}
              onClick={() => void handleFinishAndContinue(false)}
            >
              <Check className="size-4" />
              Đánh dấu đã xong
            </Button>
          )}
          {nextNode ? (
            <Button
              type="button"
              size="sm"
              disabled={saving}
              onClick={() => void handleFinishAndContinue(true)}
            >
              <span>
                {isCompleted ? 'Tiếp theo' : 'Hoàn thành & tiếp'}: {nextNode.shortTitle}
              </span>
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              disabled={saving}
              onClick={() => void handleFinishAndContinue(false).then(onBack)}
            >
              Hoàn thành & về Lộ trình
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
