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
import type { N3VocabCourseDataset, VocabMapping } from '@/types/vocab';
import type { LessonProgressRecord, SrsRecord } from '@/lib/db';
import type { SearchIndex } from '@/lib/search';
import {
  getCachedN2VocabCourse,
  getCachedN3VocabCourse,
  loadN2VocabCourse,
  loadN3VocabCourse,
  type PathNode,
} from '@/lib/linear-path';
import { stripLessonPrefix } from '@/lib/curriculum';
import { speakText } from '@/lib/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HanziStrokeLink } from '@/components/HanziStrokeLink';
import { N3LessonExtras } from '@/components/N3LessonExtras';

export interface PathN3VocabViewProps {
  node: PathNode;
  nextNode: PathNode | null;
  index: SearchIndex;
  mappings: VocabMapping[];
  srsMap: Map<string, SrsRecord>;
  progress: LessonProgressRecord | undefined;
  onBack: () => void;
  onToggleSrs: (mapping: Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>) => void;
  onCompleteStep: (nodeId: string, itemCount: number) => Promise<void>;
  onOpenNode: (node: PathNode) => void;
}

export function PathN3VocabView({
  node,
  nextNode,
  index,
  mappings,
  srsMap,
  progress,
  onBack,
  onToggleSrs,
  onCompleteStep,
  onOpenNode,
}: PathN3VocabViewProps) {
  const stepInfo = node.n3VocabStep!;
  const { anchor, anchorHskLesson } = stepInfo;
  const level = anchor.jlptLevel ?? 'N3';
  const isN2 = level === 'N2';

  const [course, setCourse] = useState<N3VocabCourseDataset | null>(() =>
    isN2 ? getCachedN2VocabCourse() : getCachedN3VocabCourse(),
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [node.id]);

  useEffect(() => {
    setLoadError(null);
    const cached = isN2 ? getCachedN2VocabCourse() : getCachedN3VocabCourse();
    if (cached) {
      setCourse(cached);
      return;
    }
    setCourse(null);
    let alive = true;
    (isN2 ? loadN2VocabCourse() : loadN3VocabCourse())
      .then((data) => {
        if (alive) setCourse(data);
      })
      .catch((err) => {
        if (alive) setLoadError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      alive = false;
    };
  }, [isN2, node.id]);

  const mappingsByJlpt = useMemo(() => {
    const map = new Map<string, VocabMapping[]>();
    for (const m of mappings) {
      const arr = map.get(m.jlptId) ?? [];
      arr.push(m);
      map.set(m.jlptId, arr);
    }
    return map;
  }, [mappings]);

  const lesson = useMemo(
    () => course?.lessons.find((l) => l.lesson === anchor.lesson) ?? null,
    [course, anchor.lesson],
  );

  if (loadError) {
    return (
      <div className="space-y-4">
        <Button type="button" variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="size-3.5" />
          Quay lại Lộ trình
        </Button>
        <div role="alert" className="rounded-xl border border-zh-border bg-zh-soft p-4 text-sm text-zh">
          Lỗi tải bài Từ vựng {level}: {loadError}
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="py-16 text-center text-sm text-muted-foreground">
        Đang nạp Từ vựng {level} · Bài {anchor.lesson}...
      </div>
    );
  }

  const isDone = Boolean(progress);

  const handleComplete = async () => {
    setCompleting(true);
    try {
      await onCompleteStep(node.id, lesson.vocab.length);
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-start sm:justify-between">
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
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="ja">JLPT {level}</Badge>
              <span className="text-xs font-medium text-muted-foreground">
                Sau {anchorHskLesson.hskLevel}: {stripLessonPrefix(anchorHskLesson.title)}
              </span>
            </div>
            <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              Từ vựng {level} · Bài {lesson.lesson}
            </h1>
            <p className="text-xs font-medium text-ja">{lesson.titleJa}</p>
            <p className="text-xs text-muted-foreground tabular-nums">
              {lesson.vocab.length} từ vựng · {lesson.grammar.length} điểm ngữ pháp · {anchor.mappedHskCount} đối chiếu HSK
            </p>
          </div>
        </div>

        <a
          href={course?.source.courseUrl ?? (isN2 ? 'https://www.udemy.com/course/japanese-n2-course/' : 'https://www.udemy.com/course/japanese-n3-course/')}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 self-start rounded-md border border-ja-border bg-ja-soft px-3 text-xs font-semibold text-ja hover:bg-ja-soft/75 sm:self-center"
        >
          <ExternalLink className="size-3.5" />
          Khóa Udemy {level}
        </a>
      </header>

      <section className="space-y-2.5" aria-label="Danh sách từ vựng N3">
        <div className="divide-y divide-border-subtle overflow-hidden rounded-xl border border-border bg-card">
          {lesson.vocab.map((v) => {
            const linked = mappingsByJlpt.get(`ja:${v.w}`) ?? [];
            const falseFriendPair = linked.find((m) => m.kind === 'false_friend');
            const nuancePair = !falseFriendPair ? linked.find((m) => Boolean(m.note)) : undefined;
            return (
              <div key={`${lesson.lesson}-${v.n}-${v.w}`} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                      #{v.n}
                    </span>
                    <HanziStrokeLink
                      text={v.w}
                      lang="ja"
                      className="text-2xl font-bold leading-tight text-ja"
                    />
                    {v.r !== v.w && <span className="text-sm text-muted-foreground">{v.r}</span>}
                    <span className="rounded border border-border-subtle bg-muted/60 px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {v.pos}
                    </span>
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
                            aria-label={inSrs ? `Gỡ ${hsk.w} - ${v.w} khỏi SRS` : `Thêm ${hsk.w} - ${v.w} vào SRS`}
                            className={`inline-flex min-h-8 [@media(pointer:coarse)]:min-h-10 items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${
                              inSrs
                                ? 'border-ok-border bg-ok-soft text-ok'
                                : 'border-zh-border bg-zh-soft/60 text-zh hover:bg-zh-soft'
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
                <p className="mt-0.5 text-xs text-muted-foreground">{v.mEn}</p>

                {falseFriendPair && (
                  <div className="mt-2.5 flex items-start gap-2 rounded-md border border-warn-border bg-warn-soft px-3 py-2 text-xs text-warn">
                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                    <span>{falseFriendPair.note}</span>
                  </div>
                )}
                {nuancePair?.note && (
                  <p className="mt-1.5 text-xs text-muted-foreground">Lưu ý: {nuancePair.note}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <N3LessonExtras lesson={lesson} startSectionNumber={2} />

      <footer className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
        <div className="text-xs text-muted-foreground">
          {isDone ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-ok">
              <CheckCircle2 className="size-4" />
              Đã hoàn thành bước Từ vựng N3 này
            </span>
          ) : (
            <span>Đánh dấu hoàn thành để mở bước tiếp theo trên Lộ trình.</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isDone && (
            <Button type="button" size="sm" disabled={completing} onClick={handleComplete}>
              <CheckCircle2 className="size-3.5" />
              {completing ? 'Đang lưu...' : 'Hoàn thành bước này'}
            </Button>
          )}
          {nextNode && (
            <Button
              type="button"
              size="sm"
              variant={isDone ? 'default' : 'outline'}
              onClick={() => onOpenNode(nextNode)}
            >
              Tiếp: {nextNode.shortTitle}
              <ArrowRight className="size-3.5" />
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}
