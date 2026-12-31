'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { State, type Grade } from 'ts-fsrs';
import { AlertTriangle, Download, ExternalLink, SlidersHorizontal, Trash2, Volume2, X } from 'lucide-react';
import type { HskLevel, JlptLevel, MappingKind, VocabMapping } from '@/types/vocab';
import type { SrsRecord } from '@/lib/db';
import { HSK_LEVELS, JLPT_LEVELS, KIND_META, SELECT_CLS, type SearchIndex } from '@/lib/search';
import { buildAnkiTsv, formatInterval, isDue, previewGrades, REVIEW_GRADES } from '@/lib/srs';
import { speakText } from '@/lib/text';
import { HanziStrokeLink } from '@/components/HanziStrokeLink';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

type FrontMode = 'vi_both' | 'zh_ja' | 'ja_zh';
type SubTab = 'review' | 'manage';
type SrsKindFilter = 'all' | 'mapped' | 'unmapped' | MappingKind;

const PAGE_SIZE = 60;

const GRADE_STYLE: Record<string, string> = {
  rose: 'border-zh-border bg-zh-soft text-zh hover:bg-zh-soft/75',
  amber: 'border-warn-border bg-warn-soft text-warn hover:bg-warn-soft/75',
  emerald: 'border-ok-border bg-ok-soft text-ok hover:bg-ok-soft/75',
  sky: 'border-ja-border bg-ja-soft text-ja hover:bg-ja-soft/75',
};

const STATE_LABEL: Record<State, string> = {
  [State.New]: 'Mới',
  [State.Learning]: 'Đang học',
  [State.Review]: 'Ôn tập',
  [State.Relearning]: 'Học lại',
};

export interface SrsViewProps {
  index: SearchIndex;
  mappingMap: Map<string, VocabMapping>;
  srsCards: SrsRecord[];
  customCount: number;
  onGrade: (record: SrsRecord, grade: Grade) => Promise<void>;
  onRemoveCard: (mappingId: string) => Promise<void>;
  onGoLookup: () => void;
  onGoCurriculum: () => void;
}

export function SrsView({
  index,
  mappingMap,
  srsCards,
  customCount,
  onGrade,
  onRemoveCard,
  onGoLookup,
  onGoCurriculum,
}: SrsViewProps) {
  const [subTab, setSubTab] = useState<SubTab>('review');
  const [frontMode, setFrontMode] = useState<FrontMode>('vi_both');
  const [hskFilter, setHskFilter] = useState<HskLevel | 'all'>('all');
  const [jlptFilter, setJlptFilter] = useState<JlptLevel | 'all'>('all');
  const [kindFilter, setKindFilter] = useState<SrsKindFilter>('all');
  const [revealed, setRevealed] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showFilters, setShowFilters] = useState(false);

  const activeFilterCount =
    (hskFilter !== 'all' ? 1 : 0) +
    (jlptFilter !== 'all' ? 1 : 0) +
    (kindFilter !== 'all' ? 1 : 0);

  const filteredCards = useMemo(() => {
    return srsCards.filter((r) => {
      const h = index.hskMap.get(r.hskId);
      if (!h) return false;
      const isUnmapped = r.jlptId === '';
      const j = isUnmapped ? undefined : index.jlptMap.get(r.jlptId);
      if (!isUnmapped && !j) return false;

      const m = mappingMap.get(r.mappingId);
      const kind: MappingKind = m?.kind ?? 'custom';
      if (hskFilter !== 'all' && h.level !== hskFilter) return false;
      if (jlptFilter !== 'all' && (!j || j.level !== jlptFilter)) return false;
      if (kindFilter === 'mapped' && isUnmapped) return false;
      if (kindFilter === 'unmapped' && !isUnmapped) return false;
      if (
        kindFilter !== 'all' &&
        kindFilter !== 'mapped' &&
        kindFilter !== 'unmapped' &&
        (isUnmapped || kind !== kindFilter)
      ) {
        return false;
      }
      return true;
    });
  }, [srsCards, index, mappingMap, hskFilter, jlptFilter, kindFilter]);

  const dueQueue = useMemo(() => {
    const now = new Date();
    return filteredCards
      .filter((r) => isDue(r, now))
      .sort((a, b) => new Date(a.card.due).getTime() - new Date(b.card.due).getTime());
  }, [filteredCards]);

  const current = dueQueue[0];
  const currentHsk = current ? index.hskMap.get(current.hskId) : undefined;
  const currentIsUnmapped = Boolean(current && current.jlptId === '');
  const currentJlpt = current && current.jlptId !== '' ? index.jlptMap.get(current.jlptId) : undefined;
  const currentMapping = current ? mappingMap.get(current.mappingId) : undefined;
  const currentKind: MappingKind = currentMapping?.kind ?? 'custom';

  const previews = useMemo(() => {
    if (!current || !revealed) return null;
    return previewGrades(current, new Date());
  }, [current, revealed]);

  const gradingRef = useRef(false);

  const handleGrade = useCallback(
    async (grade: Grade) => {
      if (!current || gradingRef.current) return;
      gradingRef.current = true;
      setRevealed(false);
      try {
        await onGrade(current, grade);
      } finally {
        gradingRef.current = false;
      }
    },
    [current, onGrade],
  );

  useEffect(() => {
    if (subTab !== 'review' || !current) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A' || el?.isContentEditable) return;
      if (document.querySelector('[role="dialog"]')) return;
      if (!revealed && (e.code === 'Space' || e.key === 'Enter')) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed) {
        const hit = REVIEW_GRADES.find((g) => g.key === e.key);
        if (hit) {
          e.preventDefault();
          void handleGrade(hit.grade);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [subTab, current, revealed, handleGrade]);

  function handleExportAnki() {
    const tsv = buildAnkiTsv(filteredCards, index.hskMap, index.jlptMap, mappingMap);
    const blob = new Blob([tsv], { type: 'text/tab-separated-values;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hankan-anki-${new Date().toISOString().slice(0, 10)}.tsv`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  return (
    <section className="flex flex-col gap-5">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Ôn tập SRS</h1>
        <span className="text-xs text-muted-foreground tabular-nums">
          {dueQueue.length} đến hạn · {srsCards.length} thẻ
        </span>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border">
        <Tabs value={subTab} onValueChange={(v) => setSubTab(v as SubTab)}>
          <TabsList className="border-b-0">
            <TabsTrigger value="review" className="tabular-nums">
              Ôn tập ({dueQueue.length})
            </TabsTrigger>
            <TabsTrigger value="manage" className="tabular-nums">
              Danh sách thẻ ({filteredCards.length})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {srsCards.length > 0 && (
          <div className="flex items-center gap-1.5 pb-1.5">
            <Button
              type="button"
              size="sm"
              variant={showFilters || activeFilterCount > 0 ? 'secondary' : 'outline'}
              aria-expanded={showFilters}
              onClick={() => setShowFilters((v) => !v)}
              className="h-8 gap-1.5 text-xs"
            >
              <SlidersHorizontal className="size-3.5" />
              Bộ lọc
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-primary px-1.5 py-0.2 text-[11px] font-bold text-primary-foreground tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </Button>

            {subTab === 'manage' && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={filteredCards.length === 0}
                onClick={handleExportAnki}
                className="h-8 text-xs"
              >
                <Download className="size-3.5" />
                Export Anki
              </Button>
            )}
          </div>
        )}
      </div>

      {srsCards.length > 0 && showFilters && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3">
          <select
            aria-label="Lọc SRS theo HSK"
            value={hskFilter}
            onChange={(e) => {
              setHskFilter(e.target.value as HskLevel | 'all');
              setRevealed(false);
            }}
            className={SELECT_CLS}
          >
            <option value="all">HSK: Tất cả</option>
            {HSK_LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc SRS theo JLPT"
            value={jlptFilter}
            onChange={(e) => {
              setJlptFilter(e.target.value as JlptLevel | 'all');
              setRevealed(false);
            }}
            className={SELECT_CLS}
          >
            <option value="all">JLPT: Tất cả</option>
            {JLPT_LEVELS.map((l) => (
              <option key={l} value={l}>
                JLPT {l}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc SRS theo loại"
            value={kindFilter}
            onChange={(e) => {
              setKindFilter(e.target.value as SrsKindFilter);
              setRevealed(false);
            }}
            className={SELECT_CLS}
          >
            <option value="all">Loại: Tất cả</option>
            <option value="mapped">Đã map JLPT</option>
            <option value="unmapped">Chưa map JLPT (chỉ HSK)</option>
            <option value="cognate">Đồng gốc</option>
            <option value="false_friend">Bẫy chữ (False Friend)</option>
            <option value="semantic">Cùng nghĩa</option>
            {customCount > 0 && <option value="custom">Tùy chỉnh</option>}
          </select>

          {activeFilterCount > 0 && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setHskFilter('all');
                setJlptFilter('all');
                setKindFilter('all');
                setRevealed(false);
              }}
            >
              <X className="size-3.5" />
              Xóa lọc
            </Button>
          )}
        </div>
      )}

      {subTab === 'review' && (
        <div className="flex flex-col gap-4">
          {current && (
            <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-muted-foreground">Mặt trước:</span>
                {([
                  ['vi_both', 'Nghĩa Việt'],
                  ['zh_ja', 'HSK → JLPT'],
                  ['ja_zh', 'JLPT → HSK'],
                ] as Array<[FrontMode, string]>).map(([mode, label]) => (
                  <Button
                    key={mode}
                    type="button"
                    size="sm"
                    variant={frontMode === mode ? 'default' : 'outline'}
                    className="h-7 px-2.5 text-xs"
                    onClick={() => {
                      setFrontMode(mode);
                      setRevealed(false);
                    }}
                  >
                    {label}
                  </Button>
                ))}
              </div>
              <span className="touch-hide text-muted-foreground">Space lật thẻ · 1–4 chấm điểm</span>
            </div>
          )}

          {!current || !currentHsk || (!currentIsUnmapped && !currentJlpt) ? (
            <Card className="flex flex-col items-center gap-3 border-dashed p-12 text-center">
              <p className="text-base font-semibold">
                {srsCards.length === 0
                  ? 'Kho SRS chưa có thẻ nào.'
                  : 'Bạn đã ôn xong toàn bộ thẻ đến hạn cho bộ lọc này.'}
              </p>
              <p className="max-w-md text-xs text-muted-foreground">
                {srsCards.length === 0
                  ? 'Vào Lộ trình học bài đầu tiên hoặc qua Tra cứu để bấm "+ SRS".'
                  : `Tổng số thẻ trong bộ lọc hiện tại: ${filteredCards.length.toLocaleString('vi-VN')}.`}
              </p>
              <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                <Button type="button" onClick={onGoCurriculum}>
                  Về Lộ trình
                </Button>
                <Button type="button" variant="outline" onClick={onGoLookup}>
                  Mở Tra cứu
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="flex w-full flex-col gap-5 overflow-hidden p-0">
              {/* Top metadata strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/45 px-5 py-3 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="zh">{currentHsk.level}</Badge>
                  <span className="text-muted-foreground">↔</span>
                  {currentJlpt ? (
                    <>
                      <Badge variant="ja">JLPT {currentJlpt.level}</Badge>
                      <Badge variant="outline" className={KIND_META[currentKind].badgeClass}>
                        {currentKind === 'false_friend' && <AlertTriangle className="size-3" />}
                        {KIND_META[currentKind].label}
                      </Badge>
                    </>
                  ) : (
                    <Badge variant="outline">Chưa map JLPT (chỉ HSK)</Badge>
                  )}
                </div>
                <span className="font-medium text-muted-foreground tabular-nums">
                  Còn {dueQueue.length} thẻ
                </span>
              </div>

              {/* Prompt face */}
              <div className="flex min-h-40 flex-col items-center justify-center gap-2 px-6 py-6 text-center">
                {frontMode === 'vi_both' && (
                  <>
                    <p className="text-xl font-bold leading-snug sm:text-2xl">
                      {!currentIsUnmapped && currentKind === 'false_friend' && currentJlpt ? (
                        <>
                          <span className="text-zh">Trung:</span> {currentHsk.m}
                          <span className="mx-2 text-border">|</span>
                          <span className="text-ja">Nhật:</span> {currentJlpt.m.split(';')[0]}
                        </>
                      ) : (
                        currentHsk.m
                      )}
                    </p>
                  </>
                )}

                {frontMode === 'zh_ja' && (
                  <>
                    <div className="flex items-center gap-3">
                      <span className="text-5xl font-bold tracking-tight text-zh">
                        {currentHsk.w}
                      </span>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="text-zh hover:bg-zh-soft"
                        onClick={() => speakText(currentHsk.w, 'zh-CN')}
                        aria-label="Nghe tiếng Trung"
                      >
                        <Volume2 className="size-5" />
                      </Button>
                    </div>
                    {currentHsk.trad && (
                      <p className="text-sm text-muted-foreground">Phồn thể: {currentHsk.trad}</p>
                    )}
                  </>
                )}

                {frontMode === 'ja_zh' &&
                  (currentJlpt ? (
                    <div className="flex items-center gap-3">
                      <span className="text-5xl font-bold tracking-tight text-ja">
                        {currentJlpt.w}
                      </span>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="text-ja hover:bg-ja-soft"
                        onClick={() => speakText(currentJlpt.w, 'ja-JP')}
                        aria-label="Nghe tiếng Nhật"
                      >
                        <Volume2 className="size-5" />
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <Badge variant="outline">Thẻ chỉ có HSK (chưa map JLPT)</Badge>
                      <p className="text-xl font-bold">{currentHsk.m}</p>
                    </div>
                  ))}
              </div>

              {!revealed ? (
                <div className="px-5 pb-5">
                  <Button type="button" size="lg" className="w-full" onClick={() => setRevealed(true)}>
                    Hiện đáp án (Space)
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col gap-4 border-t border-border px-5 py-5">
                  {!currentIsUnmapped && currentKind === 'false_friend' && (
                    <div className="flex items-start gap-2 rounded-lg border border-warn-border bg-warn-soft px-3.5 py-2.5 text-xs font-medium text-warn">
                      <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                      <span>
                        Bẫy chữ (False Friend) — cùng mặt chữ Hán nhưng nghĩa tiếng Trung và tiếng Nhật khác nhau.
                      </span>
                    </div>
                  )}

                  {/* Bilingual reveal sheet */}
                  <div className="grid overflow-hidden rounded-xl border border-border sm:grid-cols-2">
                    <div className="flex min-w-0 flex-col gap-1 bg-card p-4">
                      <div className="flex items-center justify-between">
                        <Badge variant="zh" className="text-[11px]">
                          {currentHsk.level}
                        </Badge>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="size-7 text-zh hover:bg-zh-soft"
                          onClick={() => speakText(currentHsk.w, 'zh-CN')}
                          aria-label="Phát âm tiếng Trung"
                        >
                          <Volume2 className="size-3.5" />
                        </Button>
                      </div>
                      <div className="mt-1 flex items-baseline gap-2">
                        <HanziStrokeLink text={currentHsk.w} className="text-[28px] font-bold leading-tight text-zh" />
                        {currentHsk.trad && currentHsk.trad !== currentHsk.w && (
                          <span className="text-sm text-muted-foreground">({currentHsk.trad})</span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-foreground/80">{currentHsk.p}</p>
                      <p className="mt-1.5 text-sm leading-snug text-foreground">{currentHsk.m}</p>
                      {currentHsk.sources[0] && (
                        <p className="mt-1 truncate text-[11px] text-muted-foreground">
                          {currentHsk.sources[0].courseName} · {currentHsk.sources[0].moduleTitle}
                        </p>
                      )}
                    </div>

                    {currentJlpt ? (
                      <div className="flex min-w-0 flex-col gap-1 border-t border-border-subtle bg-card p-4 sm:border-l sm:border-t-0">
                        <div className="flex items-center justify-between">
                          <Badge variant="ja" className="text-[11px]">
                            JLPT {currentJlpt.level}
                          </Badge>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-7 text-ja hover:bg-ja-soft"
                            onClick={() => speakText(currentJlpt.w, 'ja-JP')}
                            aria-label="Phát âm tiếng Nhật"
                          >
                            <Volume2 className="size-3.5" />
                          </Button>
                        </div>
                        <div className="mt-1">
                          <HanziStrokeLink
                            text={currentJlpt.w}
                            lang="ja"
                            className="text-[28px] font-bold leading-tight text-ja"
                          />
                        </div>
                        <p className="text-sm font-medium text-foreground/80">
                          {currentJlpt.r}
                        </p>
                        <p className="mt-1.5 text-sm leading-snug text-foreground">{currentJlpt.m}</p>
                        {currentMapping?.note && (
                          <p
                            className={`mt-1 text-xs leading-relaxed ${
                              currentKind === 'false_friend' ? 'font-medium text-warn' : 'text-muted-foreground'
                            }`}
                          >
                            {currentMapping.note}
                          </p>
                        )}
                        {currentJlpt.sources[0] && (
                          <a
                            href={currentJlpt.sources[0].videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex max-w-full min-w-0 items-center gap-1 text-[11px] text-ja hover:underline"
                          >
                            <ExternalLink className="size-3 shrink-0" />
                            <span className="min-w-0 truncate">{currentJlpt.sources[0].videoTitle}</span>
                          </a>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col justify-center border-t border-border-subtle bg-muted/35 p-4 text-xs text-muted-foreground sm:border-l sm:border-t-0">
                        <span className="text-sm font-semibold text-foreground">
                          Chưa map JLPT (ngoài phạm vi N5–N2)
                        </span>
                        <span className="mt-1 leading-relaxed">
                          Thẻ này nằm trên trục {currentHsk.level} và chưa có mục tương ứng trong dữ liệu JLPT N5–N2.
                        </span>
                      </div>
                    )}
                  </div>

                  {/* FSRS Grade buttons */}
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {REVIEW_GRADES.map(({ grade, key, label, tone }) => {
                      const nextDue = previews ? previews[grade].card.due : null;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => void handleGrade(grade)}
                          className={`flex flex-col items-center rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${GRADE_STYLE[tone]}`}
                        >
                          <span className="tabular-nums">
                            {key}. {label}
                          </span>
                          {nextDue && (
                            <span className="mt-0.5 text-[11px] font-medium tabular-nums opacity-85">
                              {formatInterval(nextDue)}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>
      )}

      {subTab === 'manage' && (
        <div className="flex flex-col gap-3">
          <div className="rounded-xl border border-border bg-card">
            {filteredCards.length === 0 ? (
              <div className="p-10 text-center text-sm text-muted-foreground">
                Không có thẻ nào khớp bộ lọc.
              </div>
            ) : (
              <>
                {/* Mobile stacked card layout */}
                <div className="divide-y divide-border-subtle md:hidden">
                  {filteredCards.slice(0, visibleCount).map((r) => {
                    const h = index.hskMap.get(r.hskId);
                    if (!h) return null;
                    const j = r.jlptId ? index.jlptMap.get(r.jlptId) : undefined;
                    const m = mappingMap.get(r.mappingId);
                    const kind: MappingKind = m?.kind ?? 'custom';
                    const due = isDue(r);
                    return (
                      <div key={r.mappingId} className="space-y-2 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-semibold text-zh">
                              {h.w} <span className="text-xs font-normal text-muted-foreground">{h.p}</span>
                            </div>
                            <div className="text-xs text-muted-foreground">{h.level} · {h.m}</div>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            aria-label={`Xóa thẻ ${h.w}`}
                            className="shrink-0 text-zh hover:bg-zh-soft hover:text-zh"
                            onClick={() => void onRemoveCard(r.mappingId)}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                        {j && (
                          <div className="text-xs">
                            <span className="font-semibold text-ja">{j.w}</span>{' '}
                            <span className="text-muted-foreground">({j.r}) · {j.m}</span>
                          </div>
                        )}
                        <div className="flex flex-wrap items-center gap-2 text-[11px] tabular-nums">
                          {j ? (
                            <Badge variant="outline" className={KIND_META[kind].badgeClass}>
                              {kind === 'false_friend' && <AlertTriangle className="size-3" />}
                              {KIND_META[kind].label}
                            </Badge>
                          ) : (
                            <Badge variant="outline">Chỉ HSK</Badge>
                          )}
                          <span className="text-muted-foreground">{STATE_LABEL[r.card.state]} ({r.card.reps} lần)</span>
                          <span className={due ? 'ml-auto font-semibold text-ok' : 'ml-auto text-muted-foreground'}>
                            {due ? 'Đến hạn' : formatInterval(new Date(r.card.due))}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop/tablet ruled table */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border bg-muted/60 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      <tr>
                        <th scope="col" className="px-4 py-2.5 text-zh">HSK</th>
                        <th scope="col" className="px-4 py-2.5 text-ja">JLPT</th>
                        <th scope="col" className="px-4 py-2.5">Loại</th>
                        <th scope="col" className="px-4 py-2.5">Trạng thái</th>
                        <th scope="col" className="px-4 py-2.5">Ôn tiếp</th>
                        <th scope="col" className="px-4 py-2.5 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {filteredCards.slice(0, visibleCount).map((r) => {
                        const h = index.hskMap.get(r.hskId);
                        if (!h) return null;
                        const j = r.jlptId ? index.jlptMap.get(r.jlptId) : undefined;
                        const m = mappingMap.get(r.mappingId);
                        const kind: MappingKind = m?.kind ?? 'custom';
                        const due = isDue(r);
                        return (
                          <tr key={r.mappingId} className="hover:bg-muted/35">
                            <td className="px-4 py-2.5">
                              <div className="font-semibold text-zh">
                                {h.w}{' '}
                                <span className="text-xs font-normal text-muted-foreground">{h.p}</span>
                              </div>
                              <div className="max-w-xs truncate text-xs text-muted-foreground">
                                {h.level} · {h.m}
                              </div>
                            </td>
                            <td className="px-4 py-2.5">
                              {j ? (
                                <>
                                  <div className="font-semibold text-ja">
                                    {j.w}{' '}
                                    <span className="text-xs font-normal text-muted-foreground">
                                      {j.r}
                                    </span>
                                  </div>
                                  <div className="max-w-xs truncate text-xs text-muted-foreground">
                                    JLPT {j.level} · {j.m}
                                  </div>
                                </>
                              ) : (
                                <Badge variant="outline" className="text-[11px] font-normal">
                                  Chưa map JLPT
                                </Badge>
                              )}
                            </td>
                            <td className="px-4 py-2.5">
                              {j ? (
                                <Badge variant="outline" className={KIND_META[kind].badgeClass}>
                                  {kind === 'false_friend' && <AlertTriangle className="size-3" />}
                                  {KIND_META[kind].label}
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-[11px]">
                                  Chỉ HSK
                                </Badge>
                              )}
                            </td>
                            <td className="px-4 py-2.5 text-xs text-muted-foreground tabular-nums">
                              {STATE_LABEL[r.card.state]} ({r.card.reps} lần)
                            </td>
                            <td className="px-4 py-2.5 text-xs tabular-nums">
                              {due ? (
                                <span className="font-semibold text-ok">Đến hạn</span>
                              ) : (
                                <span className="text-muted-foreground">
                                  {formatInterval(new Date(r.card.due))}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="text-zh hover:bg-zh-soft hover:text-zh"
                                onClick={() => void onRemoveCard(r.mappingId)}
                              >
                                <Trash2 className="size-3.5" />
                                Xóa
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          {visibleCount < filteredCards.length && (
            <div className="flex justify-center">
              <Button type="button" variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
                Xem thêm ({(filteredCards.length - visibleCount).toLocaleString('vi-VN')} thẻ còn lại)
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
