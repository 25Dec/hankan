'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Plus,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import type {
  GrammarMapping,
  JlptGrammarLevel,
  N3PathAnchor,
  N3VocabCourseDataset,
  N5CourseDataset,
  VocabMapping,
} from '@/types/vocab';
import type { SearchIndex } from '@/lib/search';
import { loadGrammarBundle, type GrammarBundle } from '@/lib/curriculum';
import { speakText, stripDiacritics } from '@/lib/text';
import {
  getCachedMinnaCourse,
  getCachedN3VocabCourse,
  loadMinnaCourse,
  loadN3VocabCourse,
} from '@/lib/linear-path';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { HanziStrokeLink } from '@/components/HanziStrokeLink';
import { N3GrammarCards } from '@/components/PathN3GrammarView';

export interface MinnaN5ViewProps {
  index: SearchIndex;
  mappings: VocabMapping[];
  n3Anchors: N3PathAnchor[];
  grammarMappingMap: Map<string, GrammarMapping>;
  srsIds: Set<string>;
  activeLessonNum: number | null;
  onActiveLessonChange: (lessonNum: number | null) => void;
  onToggleSrs: (mapping: Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>) => void;
}

export function MinnaN5View({
  index,
  mappings,
  n3Anchors,
  grammarMappingMap,
  srsIds,
  activeLessonNum,
  onActiveLessonChange,
  onToggleSrs,
}: MinnaN5ViewProps) {
  const [selectedLevel, setSelectedLevel] = useState<JlptGrammarLevel>(() =>
    activeLessonNum && activeLessonNum >= 26 ? 'N4' : 'N5',
  );
  const [n3Mode, setN3Mode] = useState<'vocab' | 'grammar'>('vocab');
  const [activeN3VocabLesson, setActiveN3VocabLesson] = useState<number | null>(null);
  const [n3VocabCourse, setN3VocabCourse] = useState<N3VocabCourseDataset | null>(() => getCachedN3VocabCourse());
  const [activeN3Id, setActiveN3Id] = useState<string | null>(null);
  const [grammarBundle, setGrammarBundle] = useState<GrammarBundle | null>(null);
  const [course, setCourse] = useState<N5CourseDataset | null>(() =>
    getCachedMinnaCourse(activeLessonNum && activeLessonNum >= 26 ? 'N4' : 'N5'),
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (activeLessonNum) {
      const target = activeLessonNum >= 26 ? 'N4' : 'N5';
      if (target !== selectedLevel) setSelectedLevel(target);
      setActiveN3Id(null);
      window.scrollTo({ top: 0 });
    }
  }, [activeLessonNum, selectedLevel]);

  useEffect(() => {
    if (selectedLevel === 'N3') {
      setLoadError(null);
      let alive = true;
      if (!grammarBundle) {
        loadGrammarBundle()
          .then((b) => {
            if (alive) setGrammarBundle(b);
          })
          .catch((err) => {
            if (alive) setLoadError(err instanceof Error ? err.message : String(err));
          });
      }
      if (!n3VocabCourse) {
        loadN3VocabCourse()
          .then((data) => {
            if (alive) setN3VocabCourse(data);
          })
          .catch((err) => {
            if (alive) setLoadError(err instanceof Error ? err.message : String(err));
          });
      }
      return () => {
        alive = false;
      };
    }
    const cached = getCachedMinnaCourse(selectedLevel);
    if (cached) {
      setCourse(cached);
      setLoadError(null);
      return;
    }
    setCourse(null);
    setLoadError(null);
    let alive = true;
    loadMinnaCourse(selectedLevel)
      .then((data) => {
        if (alive) setCourse(data);
      })
      .catch((err) => {
        if (alive) setLoadError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      alive = false;
    };
  }, [selectedLevel, grammarBundle, n3VocabCourse]);

  const filteredN3VocabLessons = useMemo(() => {
    if (!n3VocabCourse) return [];
    if (!query.trim()) return n3VocabCourse.lessons;
    const nq = stripDiacritics(query.trim().toLowerCase());
    return n3VocabCourse.lessons.filter((l) => {
      if (stripDiacritics(`bai ${l.lesson} ${l.titleJa} ${l.titleEn}`.toLowerCase()).includes(nq)) return true;
      return l.vocab.some((v) =>
        stripDiacritics(`${v.w} ${v.r} ${v.m} ${v.mEn}`.toLowerCase()).includes(nq),
      );
    });
  }, [n3VocabCourse, query]);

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

  const filteredN3Anchors = useMemo(() => {
    if (!query.trim()) return n3Anchors;
    const nq = stripDiacritics(query.trim().toLowerCase());
    return n3Anchors.filter((a) => {
      if (stripDiacritics(`${a.lesson} ${a.title} ${a.sourceLabel}`.toLowerCase()).includes(nq)) return true;
      if (!grammarBundle) return false;
      return a.grammarIds.some((gid) => {
        const g = grammarBundle.jlptById.get(gid);
        return g ? stripDiacritics(`${g.t} ${g.syn} ${g.ex}`.toLowerCase()).includes(nq) : false;
      });
    });
  }, [n3Anchors, query, grammarBundle]);

  const n3TotalPatterns = useMemo(
    () => n3Anchors.reduce((acc, a) => acc + a.grammarIds.length, 0),
    [n3Anchors],
  );

  const mappingsByJlpt = useMemo(() => {
    const map = new Map<string, VocabMapping[]>();
    for (const m of mappings) {
      const arr = map.get(m.jlptId) ?? [];
      arr.push(m);
      map.set(m.jlptId, arr);
    }
    return map;
  }, [mappings]);

  const normQuery = useMemo(() => stripDiacritics(query.trim().toLowerCase()), [query]);

  const filteredLessons = useMemo(() => {
    if (!course) return [];
    if (!normQuery) return course.lessons;
    return course.lessons.filter((l) => {
      const label = `bai ${l.minnaLesson}`;
      if (label.includes(normQuery) || String(l.minnaLesson) === normQuery) return true;
      const vHit = l.vocab.some((v) =>
        stripDiacritics(`${v.w} ${v.r} ${v.m}`.toLowerCase()).includes(normQuery),
      );
      if (vHit) return true;
      return l.grammar.some((g) =>
        stripDiacritics(`${g.t} ${g.syn} ${g.ex ?? ''}`.toLowerCase()).includes(normQuery),
      );
    });
  }, [course, normQuery]);

  const activeLesson = useMemo(() => {
    if (!course || !activeLessonNum) return null;
    return course.lessons.find((l) => l.minnaLesson === activeLessonNum) ?? null;
  }, [course, activeLessonNum]);

  if (loadError) {
    return (
      <div role="alert" className="rounded-xl border border-zh-border bg-zh-soft p-4 text-sm text-zh">
        Lỗi tải học phần JLPT {selectedLevel}: {loadError}
      </div>
    );
  }

  // N3 Udemy Vocab & Lesson Reader inside Học phần JLPT
  if (selectedLevel === 'N3' && activeN3VocabLesson !== null && n3VocabCourse) {
    const lIdx = n3VocabCourse.lessons.findIndex((l) => l.lesson === activeN3VocabLesson);
    const activeLessonN3 = lIdx >= 0 ? n3VocabCourse.lessons[lIdx] : null;
    if (activeLessonN3) {
      const prevN3L = lIdx > 0 ? n3VocabCourse.lessons[lIdx - 1] : null;
      const nextN3L = lIdx + 1 < n3VocabCourse.lessons.length ? n3VocabCourse.lessons[lIdx + 1] : null;
      const hskCount = activeLessonN3.vocab.filter((v) => Boolean(v.hskId)).length;
      return (
        <div className="space-y-6">
          <header className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setActiveN3VocabLesson(null)}
                aria-label="Quay lại danh sách bài từ vựng N3"
                className="mt-0.5 shrink-0"
              >
                <ArrowLeft className="size-4" />
              </Button>
              <div className="min-w-0 space-y-1">
                <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                  Online Japanese N3 · Bài {activeLessonN3.lesson}
                </h1>
                <p className="text-xs font-medium text-ja">{activeLessonN3.titleJa}</p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground tabular-nums">
                  <span className="font-semibold text-ja">JLPT N3</span>
                  <span className="text-border">·</span>
                  <a href="#n3-udemy-vocab" className="inline-flex min-h-7 items-center py-1 font-medium text-ja hover:underline">
                    1. Từ vựng ({activeLessonN3.vocab.length})
                  </a>
                  <span className="text-border">·</span>
                  <a href="#n3-udemy-grammar" className="inline-flex min-h-7 items-center py-1 font-medium text-ja hover:underline">
                    2. Ngữ pháp trong bài ({activeLessonN3.grammar.length})
                  </a>
                  {hskCount > 0 && (
                    <>
                      <span className="text-border">·</span>
                      <span>{hskCount} từ chung HSK</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!prevN3L}
                onClick={() => {
                  if (prevN3L) {
                    setActiveN3VocabLesson(prevN3L.lesson);
                    window.scrollTo({ top: 0 });
                  }
                }}
              >
                <ArrowLeft className="size-3.5" />
                Bài trước
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!nextN3L}
                onClick={() => {
                  if (nextN3L) {
                    setActiveN3VocabLesson(nextN3L.lesson);
                    window.scrollTo({ top: 0 });
                  }
                }}
              >
                Bài tiếp
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </header>

          <section id="n3-udemy-vocab" className="scroll-mt-20 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-foreground">
                1. Từ vựng ({activeLessonN3.vocab.length})
              </h2>
              <a
                href={n3VocabCourse.source.courseUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-7 items-center gap-1 py-1 text-xs font-medium text-ja hover:underline"
              >
                <ExternalLink className="size-3.5" />
                Khóa Udemy N3
              </a>
            </div>

            <div className="divide-y divide-border-subtle overflow-hidden rounded-xl border border-border bg-card">
              {activeLessonN3.vocab.map((v) => {
                const linked = mappingsByJlpt.get(`ja:${v.w}`) ?? [];
                const falseFriendPair = linked.find((m) => m.kind === 'false_friend');
                const nuancePair = !falseFriendPair ? linked.find((m) => Boolean(m.note)) : undefined;
                return (
                  <div key={`${activeLessonN3.lesson}-${v.n}-${v.w}`} className="p-4">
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
                        {v.r !== v.w && (
                          <span className="text-sm text-muted-foreground">{v.r}</span>
                        )}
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
                            const inSrs = srsIds.has(m.id);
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
                                <span>{hsk.level}: {hsk.w}</span>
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
                      <div className="mt-2 flex items-start gap-1.5 rounded-md border border-warn-border bg-warn-soft px-2.5 py-1.5 text-xs text-warn">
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

          <section id="n3-udemy-grammar" className="scroll-mt-20 space-y-3 border-t border-border pt-6">
            <h2 className="text-base font-bold text-foreground">
              2. Ngữ pháp trong bài ({activeLessonN3.grammar.length})
            </h2>
            <div className="divide-y divide-border-subtle overflow-hidden rounded-xl border border-border bg-card">
              {activeLessonN3.grammar.map((g) => (
                <div key={`${activeLessonN3.lesson}-g-${g.n}`} className="p-4">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="text-xs font-semibold text-muted-foreground tabular-nums">#{g.n}</span>
                    <span className="text-base font-bold text-ja">{g.t}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-foreground">{g.m}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{g.mEn}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      );
    }
  }

  // N3 Grammar Reader inside Học phần JLPT
  if (selectedLevel === 'N3' && activeN3Id) {
    const n3Idx = n3Anchors.findIndex((a) => a.id === activeN3Id);
    const activeN3 = n3Idx >= 0 ? n3Anchors[n3Idx] : null;
    if (activeN3) {
      const prevN3 = n3Idx > 0 ? n3Anchors[n3Idx - 1] : null;
      const nextN3 = n3Idx + 1 < n3Anchors.length ? n3Anchors[n3Idx + 1] : null;
      const entries = grammarBundle
        ? activeN3.grammarIds
            .map((id) => grammarBundle.jlptById.get(id))
            .filter((e): e is NonNullable<typeof e> => Boolean(e))
        : [];
      return (
        <div className="space-y-6">
          <header className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setActiveN3Id(null)}
                aria-label="Quay lại danh sách bài JLPT N3"
                className="mt-0.5 shrink-0"
              >
                <ArrowLeft className="size-4" />
              </Button>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                    {activeN3.ch === 10 ? activeN3.lesson : `N3 · Bài ${activeN3.lesson}`}
                  </h1>
                  <span className="text-sm font-semibold text-ja">{activeN3.title}</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground tabular-nums">
                  <span className="font-semibold text-ja">JLPT N3</span>
                  <span className="text-border">·</span>
                  <span>{activeN3.grammarIds.length} ngữ pháp</span>
                  <span className="text-border">·</span>
                  <span>{activeN3.sourceLabel}</span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!prevN3}
                onClick={() => {
                  if (prevN3) {
                    setActiveN3Id(prevN3.id);
                    window.scrollTo({ top: 0 });
                  }
                }}
              >
                <ArrowLeft className="size-3.5" />
                Bài trước
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!nextN3}
                onClick={() => {
                  if (nextN3) {
                    setActiveN3Id(nextN3.id);
                    window.scrollTo({ top: 0 });
                  }
                }}
              >
                Bài tiếp
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </header>

          {!grammarBundle ? (
            <div role="status" aria-live="polite" className="py-12 text-center text-sm text-muted-foreground">
              Đang nạp ngữ pháp JLPT N3...
            </div>
          ) : (
            <N3GrammarCards entries={entries} hskGrammarByJlptId={hskGrammarByJlptId} />
          )}
        </div>
      );
    }
  }

  if (selectedLevel !== 'N3' && !course) {
    return (
      <div role="status" aria-live="polite" className="py-20 text-center text-sm text-muted-foreground">
        Đang nạp 25 cặp bài Minna no Nihongo ({selectedLevel})...
      </div>
    );
  }

  if (selectedLevel !== 'N3' && course && activeLesson) {
    const minLesson = selectedLevel === 'N4' ? 26 : 1;
    const maxLesson = selectedLevel === 'N4' ? 50 : 25;
    const prevNum = activeLesson.minnaLesson > minLesson ? activeLesson.minnaLesson - 1 : null;
    const nextNum = activeLesson.minnaLesson < maxLesson ? activeLesson.minnaLesson + 1 : null;
    const bookNo = selectedLevel === 'N4' ? 2 : 1;
    const mappedCount = activeLesson.vocab.filter((v) => (mappingsByJlpt.get(v.jlptId)?.length ?? 0) > 0).length;

    return (
      <div className="space-y-6">
        <header className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => onActiveLessonChange(null)}
              aria-label={`Quay lại danh sách ${course.totalLessons} bài ${selectedLevel}`}
              className="mt-0.5 shrink-0"
            >
              <ArrowLeft className="size-4" />
            </Button>
            <div className="min-w-0 space-y-1">
              <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Minna no Nihongo {bookNo} · Bài {activeLesson.minnaLesson}
              </h1>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground tabular-nums">
                <span className="font-semibold text-ja">JLPT {selectedLevel}</span>
                <span className="text-border">·</span>
                <a href="#n5-vocab" className="inline-flex min-h-7 items-center py-1 font-medium text-ja hover:underline">
                  1. Từ vựng ({activeLesson.vocab.length})
                </a>
                <span className="text-border">·</span>
                <a href="#n5-grammar" className="inline-flex min-h-7 items-center py-1 font-medium text-ja hover:underline">
                  2. Ngữ pháp ({activeLesson.grammar.length})
                </a>
                {mappedCount > 0 && (
                  <>
                    <span className="text-border">·</span>
                    <span>{mappedCount} map HSK</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!prevNum}
              onClick={() => prevNum && onActiveLessonChange(prevNum)}
            >
              <ArrowLeft className="size-3.5" />
              Bài trước
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!nextNum}
              onClick={() => nextNum && onActiveLessonChange(nextNum)}
            >
              Bài tiếp
              <ArrowRight className="size-3.5" />
            </Button>
          </div>
        </header>

        {/* Bước 1: Từ vựng — hairline-ruled dictionary sheet */}
        <section id="n5-vocab" className="scroll-mt-20 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-foreground">
              1. Từ vựng ({activeLesson.vocab.length})
            </h2>
            <a
              href={activeLesson.sources.vocab.videoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-7 items-center gap-1 py-1 text-xs font-medium text-ja hover:underline"
            >
              <ExternalLink className="size-3.5" />
              Video từ vựng
            </a>
          </div>

          <div className="divide-y divide-border-subtle overflow-hidden rounded-xl border border-border bg-card">
            {activeLesson.vocab.map((v, idx) => {
              const linked = mappingsByJlpt.get(v.jlptId) ?? [];
              const falseFriendPair = linked.find((m) => m.kind === 'false_friend');
              return (
                <div key={`${activeLesson.minnaLesson}-${idx}-${v.w}`} className="p-4">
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
                      {v.r !== v.w && (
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
                          const inSrs = srsIds.has(m.id);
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
                              <span>{hsk.level}: {hsk.w}</span>
                              {inSrs ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <p className="mt-1 text-sm font-medium text-foreground">{v.m}</p>
                  {v.ex && (
                    <div className="mt-2 rounded-md border border-border-subtle bg-muted/50 px-3 py-1.5 text-xs">
                      <div className="font-medium text-foreground">{v.ex}</div>
                      {v.exVi && <div className="mt-0.5 text-muted-foreground">{v.exVi}</div>}
                    </div>
                  )}
                  {v.note && (
                    <p className="mt-1.5 text-xs text-muted-foreground">Lưu ý: {v.note}</p>
                  )}
                  {falseFriendPair && (
                    <div className="mt-2 flex items-start gap-1.5 rounded-md border border-warn-border bg-warn-soft px-2.5 py-1.5 text-xs text-warn">
                      <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                      <span>
                        Bẫy chữ với tiếng Trung
                        {falseFriendPair.note ? `: ${falseFriendPair.note}` : '.'}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bước 2: Ngữ pháp */}
        <section id="n5-grammar" className="scroll-mt-20 space-y-3 border-t border-border pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-foreground">
              2. Ngữ pháp ({activeLesson.grammar.length})
            </h2>
            <a
              href={activeLesson.sources.grammar.videoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-7 items-center gap-1 py-1 text-xs font-medium text-ja hover:underline"
            >
              <ExternalLink className="size-3.5" />
              Video ngữ pháp
            </a>
          </div>

          <div className="grid gap-3">
            {activeLesson.grammar.map((g, idx) => (
              <Card key={`${activeLesson.minnaLesson}-g-${idx}-${g.t}`} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-ja">{g.t}</h3>
                  <Badge variant="outline" className="shrink-0 tabular-nums">
                    #{g.n ?? idx + 1}
                  </Badge>
                </div>
                <div className="mt-2 rounded-md border border-border-subtle bg-muted/60 px-3 py-2 font-mono text-xs font-medium text-foreground">
                  {g.syn}
                </div>
                {g.ex && (
                  <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-foreground">{g.ex}</p>
                )}
                {g.note && (
                  <div className="mt-2.5 flex items-start gap-2 rounded-md border border-warn-border bg-warn-soft px-3 py-2 text-xs text-warn">
                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                    <span>{g.note}</span>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          Học phần JLPT
        </h1>
        <span className="text-xs text-muted-foreground tabular-nums">
          {selectedLevel === 'N3'
            ? n3Mode === 'vocab'
              ? `${n3VocabCourse?.totalLessons ?? 10} bài Udemy · ${n3VocabCourse?.totalVocab ?? 648} từ · ${n3VocabCourse?.totalGrammar ?? 94} ngữ pháp`
              : `${n3Anchors.length} bài ngữ pháp · ${n3TotalPatterns} mẫu`
            : course
              ? `${course.totalLessons} bài · ${course.totalVocab} từ · ${course.totalGrammar} ngữ pháp`
              : ''}
        </span>
      </header>

      <div className="flex flex-col gap-3 border-b border-border pb-0 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" aria-label="Chọn cấp độ JLPT" className="hsk-tablist gap-1">
          {(['N5', 'N4', 'N3'] as const).map((lvl) => {
            const active = selectedLevel === lvl;
            const label =
              lvl === 'N5' ? 'N5 · Bài 1–25' : lvl === 'N4' ? 'N4 · Bài 26–50' : 'N3 · Từ vựng & NP';
            return (
              <button
                key={lvl}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedLevel(lvl);
                  setActiveN3Id(null);
                  setActiveN3VocabLesson(null);
                  if (lvl === 'N3' && activeLessonNum !== null) onActiveLessonChange(null);
                  setQuery('');
                }}
                className={`hsk-tab inline-flex items-center px-3 py-2.5 text-sm font-bold whitespace-nowrap [--tab-ink:var(--ja)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset ${
                  active ? 'text-ja' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="relative mb-2 sm:mb-1.5 sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              selectedLevel === 'N3'
                ? 'Tìm bài, mẫu ngữ pháp N3...'
                : `Tìm bài, từ, ngữ pháp ${selectedLevel}...`
            }
            aria-label={`Tìm trong học phần JLPT ${selectedLevel}`}
            className="h-8 pr-7 pl-8 text-xs"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa tìm kiếm"
              className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {selectedLevel === 'N3' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={n3Mode === 'vocab' ? 'default' : 'outline'}
              onClick={() => {
                setN3Mode('vocab');
                setActiveN3Id(null);
              }}
            >
              Từ vựng Udemy · {n3VocabCourse?.totalLessons ?? 10} bài ({n3VocabCourse?.totalVocab ?? 648} từ)
            </Button>
            <Button
              type="button"
              size="sm"
              variant={n3Mode === 'grammar' ? 'default' : 'outline'}
              onClick={() => {
                setN3Mode('grammar');
                setActiveN3VocabLesson(null);
              }}
            >
              Ngữ pháp · {n3Anchors.length} bài ({n3TotalPatterns} mẫu)
            </Button>
          </div>

          {n3Mode === 'vocab' ? (
            !n3VocabCourse ? (
              <div className="py-12 text-center text-sm text-muted-foreground">
                Đang tải học phần từ vựng JLPT N3...
              </div>
            ) : (
              <>
                <div className="grid gap-2.5 sm:grid-cols-[repeat(2,minmax(0,1fr))]">
                  {filteredN3VocabLessons.map((lesson) => {
                    const hskCount = lesson.vocab.filter((v) => Boolean(v.hskId)).length;
                    return (
                      <button
                        key={lesson.lesson}
                        type="button"
                        onClick={() => {
                          setActiveN3VocabLesson(lesson.lesson);
                          window.scrollTo({ top: 0 });
                        }}
                        className="group flex min-h-16 w-full min-w-0 items-center justify-between gap-3 overflow-hidden rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-ja-border hover:bg-ja-soft/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="shrink-0 whitespace-nowrap text-sm font-extrabold text-foreground group-hover:text-ja">
                              Bài {String(lesson.lesson).padStart(2, '0')}
                            </span>
                            <span className="text-xs text-muted-foreground tabular-nums">
                              {lesson.vocab.length} từ · {lesson.grammar.length} ngữ pháp
                            </span>
                          </div>
                          <p className="mt-1 truncate text-xs text-muted-foreground">{lesson.titleEn}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {hskCount > 0 && (
                            <Badge variant="zh" className="tabular-nums">
                              {hskCount} chung HSK
                            </Badge>
                          )}
                          <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-ja" />
                        </div>
                      </button>
                    );
                  })}
                </div>
                {filteredN3VocabLessons.length === 0 && (
                  <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
                    Không tìm thấy bài từ vựng N3 phù hợp với &ldquo;{query}&rdquo;.
                  </div>
                )}
              </>
            )
          ) : (
            <>
              <div className="grid gap-2.5 sm:grid-cols-[repeat(2,minmax(0,1fr))]">
                {filteredN3Anchors.map((anchor) => {
                  const linkedCount = anchor.grammarIds.filter(
                    (gid) => (hskGrammarByJlptId.get(gid)?.length ?? 0) > 0,
                  ).length;
                  return (
                    <button
                      key={anchor.id}
                      type="button"
                      onClick={() => {
                        setActiveN3Id(anchor.id);
                        window.scrollTo({ top: 0 });
                      }}
                      className="group flex min-h-16 w-full min-w-0 items-center justify-between gap-3 overflow-hidden rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-ja-border hover:bg-ja-soft/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="shrink-0 whitespace-nowrap text-sm font-extrabold text-foreground group-hover:text-ja">
                            {anchor.ch === 10 ? anchor.lesson : `Bài ${anchor.lesson}`}
                          </span>
                          <span className="text-xs text-muted-foreground tabular-nums">
                            {anchor.grammarIds.length} ngữ pháp
                          </span>
                        </div>
                        <p className="mt-1 truncate text-xs text-muted-foreground">{anchor.title}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {linkedCount > 0 && (
                          <Badge variant="zh" className="tabular-nums">
                            {linkedCount} map HSK
                          </Badge>
                        )}
                        <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-ja" />
                      </div>
                    </button>
                  );
                })}
              </div>
              {filteredN3Anchors.length === 0 && (
                <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
                  Không tìm thấy bài ngữ pháp N3 phù hợp với &ldquo;{query}&rdquo;.
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <>
          <div className="grid gap-2.5 sm:grid-cols-[repeat(2,minmax(0,1fr))]">
            {filteredLessons.map((lesson) => {
              const mappedCount = lesson.vocab.filter(
                (v) => (mappingsByJlpt.get(v.jlptId)?.length ?? 0) > 0,
              ).length;
              return (
                <button
                  key={lesson.minnaLesson}
                  type="button"
                  onClick={() => onActiveLessonChange(lesson.minnaLesson)}
                  className="group flex min-h-16 w-full min-w-0 items-center justify-between gap-3 overflow-hidden rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-ja-border hover:bg-ja-soft/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="shrink-0 whitespace-nowrap text-sm font-extrabold text-foreground group-hover:text-ja">
                        Bài {String(lesson.minnaLesson).padStart(2, '0')}
                      </span>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {lesson.vocab.length} từ · {lesson.grammar.length} ngữ pháp
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {lesson.grammar.slice(0, 2).map((g) => g.t).join(' · ')}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {mappedCount > 0 && (
                      <Badge variant="zh" className="tabular-nums">
                        {mappedCount} map HSK
                      </Badge>
                    )}
                    <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-ja" />
                  </div>
                </button>
              );
            })}
          </div>

          {filteredLessons.length === 0 && (
            <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
              Không tìm thấy bài Minna {selectedLevel} phù hợp với &ldquo;{query}&rdquo;.
            </div>
          )}
        </>
      )}
    </div>
  );
}
