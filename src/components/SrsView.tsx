'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { State, type Grade } from 'ts-fsrs';
import { Download, ExternalLink, Trash2, Volume2 } from 'lucide-react';
import type { HskLevel, JlptLevel, MappingKind, StrokeOrderDataset, VocabMapping } from '@/types/vocab';
import type { SrsRecord } from '@/lib/db';
import { HSK_LEVELS, JLPT_LEVELS, KIND_META, SELECT_CLS, type SearchIndex } from '@/lib/search';
import { buildAnkiTsv, formatInterval, isDue, previewGrades, REVIEW_GRADES } from '@/lib/srs';
import { loadStrokeOrderData } from '@/lib/stroke-order';
import { speakText } from '@/lib/text';
import { StrokeOrderViewer } from '@/components/StrokeOrderViewer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

type FrontMode = 'vi_both' | 'zh_ja' | 'ja_zh';
type SubTab = 'review' | 'manage';
type SrsKindFilter = 'all' | 'mapped' | 'unmapped' | MappingKind;

const PAGE_SIZE = 60;

const GRADE_STYLE: Record<string, string> = {
  rose: 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300',
  amber: 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300',
  emerald: 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300',
  sky: 'border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100 dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-300',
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
  onGrade: (record: SrsRecord, grade: Grade) => Promise<void>;
  onRemoveCard: (mappingId: string) => Promise<void>;
  onGoLookup: () => void;
}

export function SrsView({
  index,
  mappingMap,
  srsCards,
  onGrade,
  onRemoveCard,
  onGoLookup,
}: SrsViewProps) {
  const [subTab, setSubTab] = useState<SubTab>('review');
  const [frontMode, setFrontMode] = useState<FrontMode>('vi_both');
  const [hskFilter, setHskFilter] = useState<HskLevel | 'all'>('all');
  const [jlptFilter, setJlptFilter] = useState<JlptLevel | 'all'>('all');
  const [kindFilter, setKindFilter] = useState<SrsKindFilter>('all');
  const [revealed, setRevealed] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [strokeData, setStrokeData] = useState<StrokeOrderDataset | null>(null);

  useEffect(() => {
    let active = true;
    loadStrokeOrderData()
      .then((sd) => {
        if (active) setStrokeData(sd);
      })
      .catch(() => {
        // Fallback rendered by StrokeOrderViewer
      });
    return () => {
      active = false;
    };
  }, []);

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

  const handleGrade = useCallback(
    async (grade: Grade) => {
      if (!current) return;
      setRevealed(false);
      await onGrade(current, grade);
    },
    [current, onGrade],
  );

  useEffect(() => {
    if (subTab !== 'review' || !current) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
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
    URL.revokeObjectURL(url);
  }

  return (
    <section className="flex flex-col gap-4">
      <Card className="flex flex-wrap items-center justify-between gap-3 p-3.5">
        <Tabs value={subTab} onValueChange={(v) => setSubTab(v as SubTab)}>
          <TabsList>
            <TabsTrigger value="review">Ôn tập ({dueQueue.length} đến hạn)</TabsTrigger>
            <TabsTrigger value="manage">Danh sách thẻ ({filteredCards.length})</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Lọc SRS theo HSK"
            value={hskFilter}
            onChange={(e) => {
              setHskFilter(e.target.value as HskLevel | 'all');
              setRevealed(false);
            }}
            className={SELECT_CLS}
          >
            <option value="all">Tất cả HSK (1–6)</option>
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
            <option value="all">Tất cả JLPT</option>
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
            <option value="all">Tất cả loại</option>
            <option value="mapped">Đã map JLPT</option>
            <option value="unmapped">Chưa map JLPT (chỉ HSK)</option>
            <option value="cognate">Đồng gốc</option>
            <option value="false_friend">⚠ False Friend</option>
            <option value="semantic">Cùng nghĩa</option>
            <option value="custom">Tùy chỉnh</option>
          </select>

          {subTab === 'manage' && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={filteredCards.length === 0}
              onClick={handleExportAnki}
            >
              <Download className="size-3.5" />
              Export Anki (.tsv)
            </Button>
          )}
        </div>
      </Card>

      {subTab === 'review' && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-muted-foreground">Mặt trước:</span>
              {([
                ['vi_both', 'Nghĩa Việt + Hán Việt → Cả hai'],
                ['zh_ja', 'HSK → JLPT'],
                ['ja_zh', 'JLPT → HSK'],
              ] as Array<[FrontMode, string]>).map(([mode, label]) => (
                <Button
                  key={mode}
                  type="button"
                  size="sm"
                  variant={frontMode === mode ? 'default' : 'secondary'}
                  className="h-7 rounded-full px-3"
                  onClick={() => {
                    setFrontMode(mode);
                    setRevealed(false);
                  }}
                >
                  {label}
                </Button>
              ))}
            </div>
            <span className="text-muted-foreground">Phím tắt: Space lật thẻ · 1–4 chấm điểm</span>
          </div>

          {!current || !currentHsk || (!currentIsUnmapped && !currentJlpt) ? (
            <Card className="flex flex-col items-center gap-3 border-dashed p-12 text-center">
              <p className="text-base font-medium">
                {srsCards.length === 0
                  ? 'Kho SRS chưa có thẻ nào.'
                  : 'Bạn đã ôn xong toàn bộ thẻ đến hạn cho bộ lọc này!'}
              </p>
              <p className="text-xs text-muted-foreground">
                {srsCards.length === 0
                  ? 'Vào Lộ trình học bài đầu tiên hoặc qua Tra cứu để bấm "+ SRS".'
                  : `Tổng số thẻ trong bộ lọc: ${filteredCards.length}.`}
              </p>
              <Button type="button" onClick={onGoLookup} className="mt-1">
                Mở Tra cứu
              </Button>
            </Card>
          ) : (
            <Card className="mx-auto flex w-full max-w-2xl flex-col gap-4 rounded-3xl p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="secondary" className="bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300">
                    {currentHsk.level}
                  </Badge>
                  <span className="text-muted-foreground">↔</span>
                  {currentJlpt ? (
                    <>
                      <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                        JLPT {currentJlpt.level}
                      </Badge>
                      <Badge variant="secondary" className={`rounded-full px-2.5 ${KIND_META[currentKind].badgeClass}`}>
                        {KIND_META[currentKind].label}
                      </Badge>
                    </>
                  ) : (
                    <Badge variant="outline">Chưa map JLPT (chỉ HSK)</Badge>
                  )}
                </div>
                <span className="text-muted-foreground">Còn {dueQueue.length} thẻ</span>
              </div>

              <div className="flex min-h-40 flex-col items-center justify-center gap-2 py-4 text-center">
                {frontMode === 'vi_both' && (
                  <>
                    <p className="text-xl font-semibold">
                      {!currentIsUnmapped && currentKind === 'false_friend' && currentJlpt
                        ? `Trung: ${currentHsk.m}  |  Nhật: ${currentJlpt.m.split(';')[0]}`
                        : currentHsk.m}
                    </p>
                    {(currentHsk.hv || currentJlpt?.hv) && (
                      <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                        Hán Việt: {currentHsk.hv || currentJlpt?.hv}
                      </p>
                    )}
                  </>
                )}

                {frontMode === 'zh_ja' && (
                  <>
                    <div className="flex items-center gap-3">
                      <span className="text-5xl font-bold tracking-tight">{currentHsk.w}</span>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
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

                {frontMode === 'ja_zh' && (
                  currentJlpt ? (
                    <div className="flex items-center gap-3">
                      <span className="text-5xl font-bold tracking-tight">{currentJlpt.w}</span>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => speakText(currentJlpt.w, 'ja-JP')}
                        aria-label="Nghe tiếng Nhật"
                      >
                        <Volume2 className="size-5" />
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <Badge variant="outline">Thẻ chỉ có HSK (chưa map JLPT)</Badge>
                      <p className="text-xl font-semibold">{currentHsk.m}</p>
                      {currentHsk.hv && (
                        <p className="text-xs uppercase text-muted-foreground">Hán Việt: {currentHsk.hv}</p>
                      )}
                    </div>
                  )
                )}
              </div>

              {!revealed ? (
                <Button type="button" size="lg" className="w-full" onClick={() => setRevealed(true)}>
                  Hiện đáp án (Space)
                </Button>
              ) : (
                <div className="flex flex-col gap-4 border-t border-border pt-5">
                  {!currentIsUnmapped && currentKind === 'false_friend' && (
                    <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                      ⚠ Đồng hình khác nghĩa (False Friend) — cẩn thận sự khác biệt giữa tiếng Trung và tiếng Nhật!
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl bg-muted/60 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase text-red-600 dark:text-red-400">
                          {currentHsk.level}
                        </span>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="size-7"
                          onClick={() => speakText(currentHsk.w, 'zh-CN')}
                          aria-label="Phát âm tiếng Trung"
                        >
                          <Volume2 className="size-3.5" />
                        </Button>
                      </div>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="text-2xl font-bold">{currentHsk.w}</span>
                        {currentHsk.trad && <span className="text-sm text-muted-foreground">({currentHsk.trad})</span>}
                      </div>
                      <p className="text-sm font-medium text-muted-foreground">{currentHsk.p}</p>
                      {currentHsk.hv && (
                        <p className="mt-0.5 text-xs uppercase text-muted-foreground">[{currentHsk.hv}]</p>
                      )}
                      <p className="mt-2 text-sm">{currentHsk.m}</p>
                      {currentHsk.sources[0] && (
                        <p className="mt-1.5 truncate text-[11px] text-muted-foreground">
                          Coursera: {currentHsk.sources[0].courseName} · {currentHsk.sources[0].moduleTitle}
                        </p>
                      )}
                    </div>

                    {currentJlpt ? (
                      <div className="rounded-2xl bg-muted/60 p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold uppercase text-indigo-600 dark:text-indigo-400">
                            JLPT {currentJlpt.level}
                          </span>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-7"
                            onClick={() => speakText(currentJlpt.w, 'ja-JP')}
                            aria-label="Phát âm tiếng Nhật"
                          >
                            <Volume2 className="size-3.5" />
                          </Button>
                        </div>
                        <div className="mt-1 text-2xl font-bold">{currentJlpt.w}</div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {currentJlpt.r.split(' ').slice(0, 3).join(' · ')}
                        </p>
                        {currentJlpt.hv && (
                          <p className="mt-0.5 text-xs uppercase text-muted-foreground">[{currentJlpt.hv}]</p>
                        )}
                        <p className="mt-2 text-sm">{currentJlpt.m}</p>
                        {currentMapping?.note && (
                          <p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-300">
                            {currentMapping.note}
                          </p>
                        )}
                        {currentJlpt.sources[0] && (
                          <a
                            href={currentJlpt.sources[0].videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1.5 inline-flex max-w-full items-center gap-1 truncate text-[11px] text-primary hover:underline"
                          >
                            <ExternalLink className="size-3 shrink-0" />
                            <span className="truncate">{currentJlpt.sources[0].videoTitle}</span>
                          </a>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col justify-center rounded-2xl border border-dashed border-border bg-muted/30 p-4 text-xs text-muted-foreground">
                        <span className="text-sm font-semibold text-foreground/85">
                          Chưa map JLPT (ngoài phạm vi N5–N4)
                        </span>
                        <span className="mt-1">
                          Thẻ này nằm trên trục Coursera {currentHsk.level} và chưa có mục tương ứng trong 4 playlist JLPT N5–N4.
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Interactive Stroke Order Viewer on reveal */}
                  <StrokeOrderViewer word={currentHsk.w} strokeData={strokeData} compact />

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {REVIEW_GRADES.map(({ grade, key, label, tone }) => {
                      const nextDue = previews ? previews[grade].card.due : null;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => void handleGrade(grade)}
                          className={`flex flex-col items-center rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${GRADE_STYLE[tone]}`}
                        >
                          <span>
                            {key}. {label}
                          </span>
                          {nextDue && (
                            <span className="mt-0.5 text-[11px] font-normal opacity-80">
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
          <Card className="overflow-x-auto">
            {filteredCards.length === 0 ? (
              <div className="p-10 text-center text-sm text-muted-foreground">Không có thẻ nào khớp bộ lọc.</div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3">HSK (Coursera)</th>
                    <th scope="col" className="px-4 py-3">JLPT (YouTube)</th>
                    <th scope="col" className="px-4 py-3">Loại</th>
                    <th scope="col" className="px-4 py-3">Trạng thái</th>
                    <th scope="col" className="px-4 py-3">Ôn tiếp</th>
                    <th scope="col" className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredCards.slice(0, visibleCount).map((r) => {
                    const h = index.hskMap.get(r.hskId);
                    if (!h) return null;
                    const j = r.jlptId ? index.jlptMap.get(r.jlptId) : undefined;
                    const m = mappingMap.get(r.mappingId);
                    const kind: MappingKind = m?.kind ?? 'custom';
                    const due = isDue(r);
                    return (
                      <tr key={r.mappingId} className="hover:bg-muted/40">
                        <td className="px-4 py-2.5">
                          <div className="font-semibold">
                            {h.w} <span className="text-xs font-normal text-muted-foreground">{h.p}</span>
                          </div>
                          <div className="max-w-xs truncate text-xs text-muted-foreground">
                            {h.level} · {h.m}
                          </div>
                        </td>
                        <td className="px-4 py-2.5">
                          {j ? (
                            <>
                              <div className="font-semibold">
                                {j.w}{' '}
                                <span className="text-xs font-normal text-muted-foreground">{j.r.split(' ')[0]}</span>
                              </div>
                              <div className="max-w-xs truncate text-xs text-muted-foreground">
                                JLPT {j.level} · {j.m}
                              </div>
                            </>
                          ) : (
                            <Badge variant="outline" className="text-xs font-normal">
                              Chưa map JLPT
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-2.5">
                          {j ? (
                            <Badge variant="secondary" className={`rounded-full px-2 ${KIND_META[kind].badgeClass}`}>
                              {KIND_META[kind].label}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="rounded-full px-2 text-xs">
                              Chỉ HSK
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-muted-foreground">
                          {STATE_LABEL[r.card.state]} ({r.card.reps} lần)
                        </td>
                        <td className="px-4 py-2.5 text-xs">
                          {due ? (
                            <span className="font-medium text-emerald-600 dark:text-emerald-400">Đến hạn</span>
                          ) : (
                            <span className="text-muted-foreground">{formatInterval(new Date(r.card.due))}</span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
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
            )}
          </Card>

          {visibleCount < filteredCards.length && (
            <div className="flex justify-center">
              <Button type="button" variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
                Xem thêm ({filteredCards.length - visibleCount} thẻ còn lại)
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
