'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Volume2,
} from 'lucide-react';
import type { GrammarEntry, GrammarMapping } from '@/types/vocab';
import type { LessonProgressRecord } from '@/lib/db';
import type { PathNode } from '@/lib/linear-path';
import { loadGrammarBundle, splitLessonTitle, type GrammarBundle } from '@/lib/curriculum';
import { speakText } from '@/lib/text';
import { HanziStrokeLink } from '@/components/HanziStrokeLink';
import { HighlightedSentence, SentenceHighlightLegend, UsageClauseList } from '@/components/HighlightedSentence';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export interface PathN3GrammarViewProps {
  node: PathNode;
  nextNode: PathNode | null;
  grammarMappingMap: Map<string, GrammarMapping>;
  progress?: LessonProgressRecord;
  onBack: () => void;
  onCompleteStep: (lessonId: string) => Promise<void>;
  onOpenNode: (node: PathNode) => void;
}

const GRAMMAR_KIND_LABEL: Record<GrammarMapping['kind'], { label: string; cls: string }> = {
  equivalent: { label: 'Tương đương', cls: 'border-ok-border bg-ok-soft text-ok' },
  partial: { label: 'Tương đồng', cls: 'border-ja-border bg-ja-soft text-ja' },
  contrast: { label: 'Đối chiếu', cls: 'border-warn-border bg-warn-soft text-warn' },
};

export function N3GrammarCards({
  entries,
  hskGrammarByJlptId,
}: {
  entries: GrammarEntry[];
  hskGrammarByJlptId: Map<string, Array<{ gm: GrammarMapping; hskTitle: string; hskLevel: string }>>;
}) {
  return (
    <section className="space-y-3" aria-label="Danh sách ngữ pháp JLPT N3">
      <div className="flex justify-end">
        <SentenceHighlightLegend lang="ja" />
      </div>
      {entries.map((g, idx) => {
        const linkedHsk = hskGrammarByJlptId.get(g.id) ?? [];
        const firstExampleJa = g.ex
          .split('\n')
          .find((line) => line.trim() && !line.startsWith('Nghĩa:') && !line.startsWith('→'));
        return (
          <Card key={g.id} className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-wrap items-baseline gap-2">
                <HanziStrokeLink text={g.t} lang="ja" className="text-base font-bold text-ja sm:text-lg" />
                {firstExampleJa && (
                  <button
                    type="button"
                    onClick={() => speakText(firstExampleJa, 'ja-JP')}
                    aria-label={`Nghe ví dụ ${g.t}`}
                    className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-ja"
                  >
                    <Volume2 className="size-4" />
                  </button>
                )}
              </div>
              <Badge variant="outline" className="shrink-0 tabular-nums">
                #{idx + 1}
              </Badge>
            </div>

            {g.syn && (
              <div className="mt-2.5 whitespace-pre-line rounded-md border border-border-subtle bg-muted/50 px-3 py-2 font-mono text-xs font-medium text-foreground">
                <HighlightedSentence text={g.syn} lang="ja" />
              </div>
            )}

            {g.ex && (
              <div className="mt-2.5 space-y-1 text-sm leading-relaxed text-foreground">
                {g.ex.split('\n').map((line, li) => {
                  const isMeaning = line.startsWith('Nghĩa:');
                  const isVi = line.startsWith('→');
                  return (
                    <p
                      key={li}
                      className={
                        isMeaning
                          ? 'font-semibold text-foreground'
                          : isVi
                            ? 'pb-1.5 text-xs text-muted-foreground'
                            : 'pt-0.5 font-medium text-foreground'
                      }
                    >
                      {isMeaning || isVi ? line : <HighlightedSentence text={line} lang="ja" />}
                    </p>
                  );
                })}
              </div>
            )}

            {g.note && (
              <div className="mt-2 rounded-md border border-border-subtle bg-muted/35 px-3 py-2">
                <UsageClauseList text={g.note} className="text-xs leading-relaxed text-muted-foreground" dotClassName="bg-ja/60" />
              </div>
            )}

            {linkedHsk.length > 0 && (
              <div className="mt-3 space-y-1.5 border-t border-border-subtle pt-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zh">
                  Đối chiếu ngữ pháp HSK tương ứng
                </div>
                {linkedHsk.map(({ gm, hskTitle, hskLevel }) => {
                  const km = GRAMMAR_KIND_LABEL[gm.kind];
                  return (
                    <div
                      key={gm.id}
                      className="rounded-md border border-zh-border bg-zh-soft/60 px-3 py-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-zh">
                          {hskLevel} · {hskTitle}
                        </span>
                        <Badge className={km.cls}>{km.label}</Badge>
                      </div>
                      {gm.note && <p className="mt-1 text-foreground/85">{gm.note}</p>}
                    </div>
                  );
                })}
              </div>
            )}

            {g.sources.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
                {g.sources.map((src, si) => (
                  <span key={`${g.id}-src-${si}`}>
                    {si > 0 ? '· ' : ''}
                    {src.videoTitle}
                  </span>
                ))}
              </div>
            )}
          </Card>
        );
      })}
    </section>
  );
}

export function PathN3GrammarView({
  node,
  nextNode,
  grammarMappingMap,
  progress,
  onBack,
  onCompleteStep,
  onOpenNode,
}: PathN3GrammarViewProps) {
  const { anchor, anchorHskLesson } = node.n3Step!;
  const [bundle, setBundle] = useState<GrammarBundle | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [node.id]);

  useEffect(() => {
    if (bundle) return;
    setLoadError(null);
    let alive = true;
    loadGrammarBundle()
      .then((b) => {
        if (alive) setBundle(b);
      })
      .catch((err) => {
        if (alive) setLoadError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      alive = false;
    };
  }, [node.id, bundle]);

  const entries = useMemo(() => {
    if (!bundle) return [];
    return anchor.grammarIds
      .map((id) => bundle.jlptById.get(id))
      .filter((e): e is NonNullable<typeof e> => Boolean(e));
  }, [bundle, anchor.grammarIds]);

  const hskGrammarByJlptId = useMemo(() => {
    const map = new Map<string, Array<{ gm: GrammarMapping; hskTitle: string; hskLevel: string }>>();
    if (!bundle) return map;
    for (const gm of grammarMappingMap.values()) {
      const hg = bundle.hskById.get(gm.hskGrammarId);
      if (!hg) continue;
      const arr = map.get(gm.jlptGrammarId) ?? [];
      arr.push({ gm, hskTitle: hg.t, hskLevel: hg.l });
      map.set(gm.jlptGrammarId, arr);
    }
    return map;
  }, [bundle, grammarMappingMap]);

  async function handleFinishAndContinue(goNext: boolean) {
    setSaving(true);
    try {
      await onCompleteStep(node.id);
      if (goNext && nextNode) onOpenNode(nextNode);
    } finally {
      setSaving(false);
    }
  }

  const isCompleted = Boolean(progress);

  if (loadError) {
    return (
      <div className="space-y-4">
        <Button type="button" variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4" />
          Quay lại Lộ trình
        </Button>
        <div role="alert" className="rounded-xl border border-zh-border bg-zh-soft p-4 text-sm text-zh">
          Lỗi tải ngữ pháp N3: {loadError}
        </div>
      </div>
    );
  }

  if (!bundle) {
    return (
      <div role="status" aria-live="polite" className="py-20 text-center text-sm text-muted-foreground">
        Đang nạp JLPT N3 · {anchor.lesson}...
      </div>
    );
  }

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
                {anchor.ch === 10 ? anchor.lesson : `N3 · Bài ${anchor.lesson}`}
              </h1>
              <span className="text-sm font-semibold text-ja">{anchor.title}</span>
              {isCompleted && (
                <Badge variant="ok" className="self-center gap-1">
                  <CheckCircle2 className="size-3" />
                  Đã xong
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground tabular-nums">
              <span className="font-semibold text-ja">JLPT N3</span>
              <span className="text-border">·</span>
              <span>{entries.length} ngữ pháp</span>
              <span className="text-border">·</span>
              <span>{anchor.sourceLabel}</span>
              <span className="text-border">·</span>
              <span>
                Sau{' '}
                <span className="font-semibold text-zh">
                  {anchorHskLesson.hskLevel} · {splitLessonTitle(anchorHskLesson.title).main}
                </span>
              </span>
            </div>
          </div>
        </div>
      </header>

      <N3GrammarCards entries={entries} hskGrammarByJlptId={hskGrammarByJlptId} />

      {/* Footer Progression CTA */}
      <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="text-xs text-muted-foreground">
          {nextNode
            ? `Hoàn tất ${anchor.ch === 10 ? anchor.lesson : `N3 Bài ${anchor.lesson}`} để tiếp tục nhịp học trên lộ trình.`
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
