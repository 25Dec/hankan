'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Plus,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import type { N5CourseDataset, VocabMapping } from '@/types/vocab';
import type { SearchIndex } from '@/lib/search';
import { speakText, stripDiacritics } from '@/lib/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

let n5CourseCache: N5CourseDataset | null = null;
let n4CourseCache: N5CourseDataset | null = null;

export interface MinnaN5ViewProps {
  index: SearchIndex;
  mappings: VocabMapping[];
  srsIds: Set<string>;
  activeLessonNum: number | null;
  onActiveLessonChange: (lessonNum: number | null) => void;
  onToggleSrs: (mapping: Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>) => void;
}

export function MinnaN5View({
  index,
  mappings,
  srsIds,
  activeLessonNum,
  onActiveLessonChange,
  onToggleSrs,
}: MinnaN5ViewProps) {
  const [selectedLevel, setSelectedLevel] = useState<'N5' | 'N4'>(() =>
    activeLessonNum && activeLessonNum >= 26 ? 'N4' : 'N5',
  );
  const [course, setCourse] = useState<N5CourseDataset | null>(() =>
    activeLessonNum && activeLessonNum >= 26 ? n4CourseCache : n5CourseCache,
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (activeLessonNum) {
      const target = activeLessonNum >= 26 ? 'N4' : 'N5';
      if (target !== selectedLevel) setSelectedLevel(target);
    }
  }, [activeLessonNum, selectedLevel]);

  useEffect(() => {
    const cached = selectedLevel === 'N4' ? n4CourseCache : n5CourseCache;
    if (cached) {
      setCourse(cached);
      setLoadError(null);
      return;
    }
    setCourse(null);
    setLoadError(null);
    let alive = true;
    const url = selectedLevel === 'N4' ? '/data/n4-course.json' : '/data/n5-course.json';
    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`Không tải được ${url} (HTTP ${r.status})`);
        return r.json() as Promise<N5CourseDataset>;
      })
      .then((data) => {
        if (selectedLevel === 'N4') n4CourseCache = data;
        else n5CourseCache = data;
        if (alive) setCourse(data);
      })
      .catch((err) => {
        if (alive) setLoadError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      alive = false;
    };
  }, [selectedLevel]);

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
        Lỗi tải học phần Minna {selectedLevel}: {loadError}
      </div>
    );
  }

  if (!course) {
    return (
      <div role="status" aria-live="polite" className="py-20 text-center text-sm text-muted-foreground">
        Đang nạp 25 cặp bài Minna no Nihongo ({selectedLevel})...
      </div>
    );
  }

  if (activeLesson) {
    const minLesson = selectedLevel === 'N4' ? 26 : 1;
    const maxLesson = selectedLevel === 'N4' ? 50 : 25;
    const prevNum = activeLesson.minnaLesson > minLesson ? activeLesson.minnaLesson - 1 : null;
    const nextNum = activeLesson.minnaLesson < maxLesson ? activeLesson.minnaLesson + 1 : null;
    const bookNo = selectedLevel === 'N4' ? 2 : 1;
    const mappedCount = activeLesson.vocab.filter((v) => (mappingsByJlpt.get(v.jlptId)?.length ?? 0) > 0).length;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-10 gap-1.5"
            onClick={() => onActiveLessonChange(null)}
          >
            <ArrowLeft className="size-4" />
            Tất cả {course.totalLessons} bài
          </Button>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!prevNum}
              className="min-h-10 gap-1"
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
              className="min-h-10 gap-1"
              onClick={() => nextNum && onActiveLessonChange(nextNum)}
            >
              Bài tiếp
              <ArrowRight className="size-3.5" />
            </Button>
          </div>
        </div>

        <header className="border-b border-border pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-jp-soft text-jp border-jp-border">JLPT {selectedLevel}</Badge>
            <span className="text-xs text-muted-foreground tabular-nums">
              {activeLesson.vocab.length} từ vựng → {activeLesson.grammar.length} ngữ pháp · {mappedCount} từ có map HSK
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground">
            Minna no Nihongo {bookNo} · Bài {activeLesson.minnaLesson}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Thứ tự học khuyến nghị: học trọn phần <strong>1. Từ vựng</strong> trước, sau đó chuyển sang <strong>2. Ngữ pháp</strong>.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href="#n5-vocab"
              className="inline-flex min-h-9 items-center rounded-md border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted"
            >
              1. Từ vựng ({activeLesson.vocab.length})
            </a>
            <a
              href="#n5-grammar"
              className="inline-flex min-h-9 items-center rounded-md border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted"
            >
              2. Ngữ pháp ({activeLesson.grammar.length})
            </a>
          </div>
        </header>

        {/* Bước 1: Từ vựng */}
        <section id="n5-vocab" className="scroll-mt-20 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-foreground">
              1. Từ vựng Bài {activeLesson.minnaLesson} ({activeLesson.vocab.length})
            </h2>
            <a
              href={activeLesson.sources.vocab.videoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-jp hover:underline"
            >
              <ExternalLink className="size-3.5" />
              Video từ vựng
            </a>
          </div>

          <div className="grid gap-2.5">
            {activeLesson.vocab.map((v, idx) => {
              const linked = mappingsByJlpt.get(v.jlptId) ?? [];
              return (
                <Card key={`${activeLesson.minnaLesson}-${idx}-${v.w}`} className="p-3.5 sm:p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                        <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                          #{v.n ?? idx + 1}
                        </span>
                        <span className="text-xl font-bold text-jp">{v.w}</span>
                        {v.r !== v.w && (
                          <span className="text-sm text-muted-foreground">{v.r}</span>
                        )}
                        <button
                          type="button"
                          onClick={() => speakText(v.r || v.w, 'ja-JP')}
                          aria-label={`Phát âm ${v.w}`}
                          className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-jp"
                        >
                          <Volume2 className="size-4" />
                        </button>
                      </div>
                      <p className="mt-1 text-sm font-medium text-foreground">{v.m}</p>
                      {v.ex && (
                        <div className="mt-2 rounded-md bg-muted/60 px-3 py-1.5 text-xs">
                          <div className="font-medium text-foreground">{v.ex}</div>
                          {v.exVi && <div className="mt-0.5 text-muted-foreground">{v.exVi}</div>}
                        </div>
                      )}
                      {v.note && (
                        <p className="mt-1.5 text-xs text-muted-foreground">Lưu ý: {v.note}</p>
                      )}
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
                              className={`inline-flex min-h-8 [@media(pointer:coarse)]:min-h-10 items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                                inSrs
                                  ? 'border-jp-border bg-jp-soft text-jp'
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
                </Card>
              );
            })}
          </div>
        </section>

        {/* Bước 2: Ngữ pháp */}
        <section id="n5-grammar" className="scroll-mt-20 space-y-3 border-t border-border pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-foreground">
              2. Ngữ pháp Bài {activeLesson.minnaLesson} ({activeLesson.grammar.length})
            </h2>
            <a
              href={activeLesson.sources.grammar.videoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-jp hover:underline"
            >
              <ExternalLink className="size-3.5" />
              Video ngữ pháp
            </a>
          </div>

          <div className="grid gap-3">
            {activeLesson.grammar.map((g, idx) => (
              <Card key={`${activeLesson.minnaLesson}-g-${idx}-${g.t}`} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-jp">{g.t}</h3>
                  <Badge variant="outline" className="shrink-0 tabular-nums">
                    #{g.n ?? idx + 1}
                  </Badge>
                </div>
                <div className="mt-2 rounded-md border border-border bg-muted/60 px-3 py-2 text-xs font-medium text-foreground">
                  {g.syn}
                </div>
                {g.ex && (
                  <p className="mt-2.5 text-sm leading-relaxed text-foreground">{g.ex}</p>
                )}
                {g.note && (
                  <div className="mt-2.5 rounded-md border border-amber-300/70 bg-amber-50 px-3 py-2 text-xs text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-100">
                    Lưu ý: {g.note}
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
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Học phần Minna N5–N4
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {course.totalLessons} cặp bài ({selectedLevel === 'N4' ? 'Bài 26–50' : 'Bài 1–25'}) · {course.totalVocab} mục từ vựng · {course.totalGrammar} mẫu ngữ pháp · Học <strong>Từ vựng</strong> trước, <strong>Ngữ pháp</strong> sau.
            </p>
          </div>
          <div role="tablist" aria-label="Chọn cấp độ JLPT" className="inline-flex rounded-lg border border-border bg-muted/60 p-1">
            {(['N5', 'N4'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                role="tab"
                aria-selected={selectedLevel === lvl}
                onClick={() => {
                  setSelectedLevel(lvl);
                  setQuery('');
                }}
                className={`min-h-9 rounded-md px-3.5 text-xs font-bold transition-colors ${
                  selectedLevel === lvl
                    ? 'bg-card text-jp shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {lvl === 'N5' ? 'N5 · Bài 1–25' : 'N4 · Bài 26–50'}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Tìm bài, từ vựng hoặc ngữ pháp ${selectedLevel}...`}
          aria-label={`Tìm trong học phần Minna ${selectedLevel}`}
          className="pr-9 pl-9"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Xóa tìm kiếm"
            className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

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
              className="group flex min-h-16 w-full min-w-0 items-center justify-between gap-3 overflow-hidden rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-jp-border hover:bg-jp-soft/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="shrink-0 whitespace-nowrap text-sm font-extrabold text-foreground">
                    Bài {String(lesson.minnaLesson).padStart(2, '0')}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Từ vựng ({lesson.vocab.length}) → Ngữ pháp ({lesson.grammar.length})
                  </span>
                </div>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {lesson.grammar.slice(0, 2).map((g) => g.t).join(' · ')}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {mappedCount > 0 && (
                  <Badge variant="outline" className="border-zh-border bg-zh-soft/60 text-zh tabular-nums">
                    {mappedCount} map HSK
                  </Badge>
                )}
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-jp" />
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
    </div>
  );
}
