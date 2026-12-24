'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, ExternalLink, Pencil, PenTool, Plus, Volume2 } from 'lucide-react';
import type {
  HskLevel,
  HskWord,
  JlptLevel,
  JlptWord,
  MappingKind,
  StrokeOrderDataset,
  VocabMapping,
} from '@/types/vocab';
import {
  HSK_LEVELS,
  JLPT_LEVELS,
  KIND_META,
  matchesTokens,
  normalizeQueryTokens,
  SELECT_CLS,
  type SearchIndex,
} from '@/lib/search';
import { loadStrokeOrderData } from '@/lib/stroke-order';
import { unmappedSrsId } from '@/lib/srs';
import { speakText } from '@/lib/text';
import { StrokeOrderViewer } from '@/components/StrokeOrderViewer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

type KindFilter = 'all' | MappingKind | 'unmapped_hsk' | 'unmapped_jlpt';

const PAGE_SIZE = 60;

export interface LookupViewProps {
  index: SearchIndex;
  hskList: HskWord[];
  jlptList: JlptWord[];
  mappings: VocabMapping[];
  srsIds: Set<string>;
  externalQuery?: string;
  onToggleSrs: (mapping: Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>) => void;
  onBulkAddSrs: (mappings: Array<Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>>) => void;
  onEditMapping: (mapping: VocabMapping) => void;
  onPairWord: (opts: { hskId?: string; jlptId?: string }) => void;
}

export function LookupView({
  index,
  hskList,
  jlptList,
  mappings,
  srsIds,
  externalQuery,
  onToggleSrs,
  onBulkAddSrs,
  onEditMapping,
  onPairWord,
}: LookupViewProps) {
  const [query, setQuery] = useState(externalQuery ?? '');
  const [hskFilter, setHskFilter] = useState<HskLevel | 'all'>('all');
  const [jlptFilter, setJlptFilter] = useState<JlptLevel | 'all'>('all');
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [openStrokeId, setOpenStrokeId] = useState<string | null>(null);
  const [strokeData, setStrokeData] = useState<StrokeOrderDataset | null>(null);

  useEffect(() => {
    if (externalQuery !== undefined) {
      setQuery(externalQuery);
      setHskFilter('all');
      setJlptFilter('all');
      setKindFilter('all');
      setVisibleCount(PAGE_SIZE);
    }
  }, [externalQuery]);

  useEffect(() => {
    if (!openStrokeId || strokeData) return;
    let active = true;
    loadStrokeOrderData()
      .then((sd) => {
        if (active) setStrokeData(sd);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [openStrokeId, strokeData]);

  const tokens = useMemo(() => normalizeQueryTokens(query), [query]);

  const mappedSets = useMemo(() => {
    const hsk = new Set<string>();
    const jlpt = new Set<string>();
    for (const m of mappings) {
      hsk.add(m.hskId);
      jlpt.add(m.jlptId);
    }
    return { hsk, jlpt };
  }, [mappings]);

  const filteredMappings = useMemo(() => {
    if (kindFilter === 'unmapped_hsk' || kindFilter === 'unmapped_jlpt') return [];
    const out: VocabMapping[] = [];
    for (const m of mappings) {
      if (kindFilter !== 'all' && m.kind !== kindFilter) continue;
      const h = index.hskMap.get(m.hskId);
      const j = index.jlptMap.get(m.jlptId);
      if (!h || !j) continue;
      if (hskFilter !== 'all' && h.level !== hskFilter) continue;
      if (jlptFilter !== 'all' && j.level !== jlptFilter) continue;
      if (tokens.length > 0) {
        const hs = index.hskSearch.get(h.id) ?? '';
        const js = index.jlptSearch.get(j.id) ?? '';
        if (!matchesTokens(`${hs} ${js}`, tokens)) continue;
      }
      out.push(m);
    }
    return out;
  }, [mappings, kindFilter, hskFilter, jlptFilter, tokens, index]);

  const filteredUnmappedHsk = useMemo(() => {
    if (kindFilter !== 'unmapped_hsk') return [];
    return hskList.filter((h) => {
      if (mappedSets.hsk.has(h.id)) return false;
      if (hskFilter !== 'all' && h.level !== hskFilter) return false;
      if (tokens.length > 0 && !matchesTokens(index.hskSearch.get(h.id) ?? '', tokens)) return false;
      return true;
    });
  }, [kindFilter, hskList, mappedSets.hsk, hskFilter, tokens, index]);

  const filteredUnmappedJlpt = useMemo(() => {
    if (kindFilter !== 'unmapped_jlpt') return [];
    return jlptList.filter((j) => {
      if (mappedSets.jlpt.has(j.id)) return false;
      if (jlptFilter !== 'all' && j.level !== jlptFilter) return false;
      if (tokens.length > 0 && !matchesTokens(index.jlptSearch.get(j.id) ?? '', tokens)) return false;
      return true;
    });
  }, [kindFilter, jlptList, mappedSets.jlpt, jlptFilter, tokens, index]);

  const unaddedMappings = useMemo(
    () => filteredMappings.filter((m) => !srsIds.has(m.id)),
    [filteredMappings, srsIds],
  );

  const resetPaging = () => setVisibleCount(PAGE_SIZE);

  const totalShown =
    kindFilter === 'unmapped_hsk'
      ? filteredUnmappedHsk.length
      : kindFilter === 'unmapped_jlpt'
        ? filteredUnmappedJlpt.length
        : filteredMappings.length;

  return (
    <section className="flex flex-col gap-4">
      <Card className="flex flex-col gap-3 p-4">
        <Input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            resetPaging();
          }}
          placeholder="Tra Hán tự (学习/學習), Pinyin (xuexi), Kana/Romaji (benkyou), nghĩa Việt, Hán Việt..."
          aria-label="Tìm kiếm từ vựng song song"
          className="h-10"
        />

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Lọc cấp độ HSK"
            value={hskFilter}
            onChange={(e) => {
              setHskFilter(e.target.value as HskLevel | 'all');
              resetPaging();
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
            aria-label="Lọc cấp độ JLPT"
            value={jlptFilter}
            onChange={(e) => {
              setJlptFilter(e.target.value as JlptLevel | 'all');
              resetPaging();
            }}
            className={SELECT_CLS}
          >
            <option value="all">Tất cả JLPT (N5–N4)</option>
            {JLPT_LEVELS.map((l) => (
              <option key={l} value={l}>
                JLPT {l}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc loại mapping"
            value={kindFilter}
            onChange={(e) => {
              setKindFilter(e.target.value as KindFilter);
              resetPaging();
            }}
            className={SELECT_CLS}
          >
            <option value="all">Tất cả loại cặp</option>
            <option value="cognate">Đồng gốc (Cognate)</option>
            <option value="false_friend">⚠ False Friend</option>
            <option value="semantic">Cùng nghĩa (Semantic)</option>
            <option value="custom">Tùy chỉnh</option>
            <option value="unmapped_hsk">Chưa map — HSK (chỉ Coursera)</option>
            <option value="unmapped_jlpt">Chưa map — JLPT N5–N4</option>
          </select>

          {(query || hskFilter !== 'all' || jlptFilter !== 'all' || kindFilter !== 'all') && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setQuery('');
                setHskFilter('all');
                setJlptFilter('all');
                setKindFilter('all');
                resetPaging();
              }}
            >
              Xóa lọc
            </Button>
          )}

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">{totalShown.toLocaleString('vi-VN')} kết quả</span>
            {kindFilter !== 'unmapped_hsk' && kindFilter !== 'unmapped_jlpt' && unaddedMappings.length > 0 && (
              <>
                <Button type="button" size="sm" onClick={() => onBulkAddSrs(unaddedMappings.slice(0, 20))}>
                  + Thêm {Math.min(20, unaddedMappings.length)} vào SRS
                </Button>
                {unaddedMappings.length > 20 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onBulkAddSrs(unaddedMappings.slice(0, 100))}
                  >
                    +{Math.min(100, unaddedMappings.length)}
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </Card>

      {kindFilter !== 'unmapped_hsk' && kindFilter !== 'unmapped_jlpt' && (
        <div className="flex flex-col gap-2.5">
          {filteredMappings.slice(0, visibleCount).map((m, idx) => {
            const h = index.hskMap.get(m.hskId)!;
            const j = index.jlptMap.get(m.jlptId)!;
            const inSrs = srsIds.has(m.id);
            const meta = KIND_META[m.kind];
            const isFF = m.kind === 'false_friend';
            const showStroke = openStrokeId === m.id;

            return (
              <article
                key={m.id}
                className={`rounded-2xl border bg-card p-4 text-card-foreground shadow-xs transition ${
                  idx >= 10 ? 'deferred-card' : ''
                } ${
                  isFF
                    ? 'border-amber-300/80 border-l-4 border-l-amber-500 dark:border-amber-800/70 dark:border-l-amber-500'
                    : 'border-border'
                }`}
              >
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline" className="text-[11px] font-medium text-muted-foreground">
                      {h.level} ↔ JLPT {j.level}
                    </Badge>
                    <Badge variant="secondary" className={`rounded-full px-2.5 ${meta.badgeClass}`}>
                      {meta.label}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      size="sm"
                      variant={showStroke ? 'secondary' : 'ghost'}
                      aria-expanded={showStroke}
                      onClick={() => setOpenStrokeId(showStroke ? null : m.id)}
                    >
                      <PenTool className="size-3" />
                      Nét chữ
                    </Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => onEditMapping(m)}>
                      <Pencil className="size-3" />
                      Sửa
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={inSrs ? 'secondary' : 'outline'}
                      className={
                        inSrs
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300'
                          : ''
                      }
                      onClick={() => onToggleSrs(m)}
                    >
                      {inSrs ? (
                        <>
                          <Check className="size-3.5" />
                          Đã có SRS
                        </>
                      ) : (
                        <>
                          <Plus className="size-3.5" />
                          SRS
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 sm:divide-x sm:divide-border">
                  <div className="flex flex-col gap-1 pr-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-semibold tracking-tight">{h.w}</span>
                      {h.trad && <span className="text-sm text-muted-foreground">({h.trad})</span>}
                      <span className="text-sm text-muted-foreground">{h.p}</span>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => speakText(h.w, 'zh-CN')}
                        aria-label={`Phát âm tiếng Trung ${h.w}`}
                        className="ml-auto size-7"
                      >
                        <Volume2 className="size-3.5" />
                      </Button>
                    </div>
                    {h.hv && (
                      <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        [{h.hv}]
                      </div>
                    )}
                    <p className="text-sm text-foreground/90">{h.m}</p>
                    {h.sources[0] && (
                      <p className="truncate text-[11px] text-muted-foreground">
                        Coursera: {h.sources[0].courseName} · {h.sources[0].moduleTitle}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1 sm:pl-4">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-semibold tracking-tight">{j.w}</span>
                      <span className="truncate text-sm text-muted-foreground" title={j.r}>
                        {j.r.split(' ').slice(0, 3).join(' · ')}
                      </span>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => speakText(j.w, 'ja-JP')}
                        aria-label={`Phát âm tiếng Nhật ${j.w}`}
                        className="ml-auto size-7"
                      >
                        <Volume2 className="size-3.5" />
                      </Button>
                    </div>
                    {j.hv && (
                      <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        [{j.hv}]
                      </div>
                    )}
                    <p className="line-clamp-2 text-sm text-foreground/90">{j.m}</p>
                    {m.note && (
                      <p className="text-xs font-medium text-amber-700 dark:text-amber-300">{m.note}</p>
                    )}
                    {j.sources[0] && (
                      <a
                        href={j.sources[0].videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 truncate text-[11px] text-primary hover:underline"
                      >
                        <ExternalLink className="size-3 shrink-0" />
                        <span className="truncate">{j.sources[0].videoTitle}</span>
                      </a>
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

      {kindFilter === 'unmapped_hsk' && (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {filteredUnmappedHsk.slice(0, visibleCount).map((h, idx) => {
            const uid = unmappedSrsId(h.id);
            const inSrs = srsIds.has(uid);
            const showStroke = openStrokeId === h.id;
            return (
              <Card
                key={h.id}
                className={`flex flex-col gap-2.5 p-3.5 ${idx >= 10 ? 'deferred-card' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <Badge variant="secondary" className="bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300">
                        {h.level}
                      </Badge>
                      <Badge variant="outline" className="text-[10px]">
                        Chưa map JLPT
                      </Badge>
                      <span className="text-lg font-semibold">{h.w}</span>
                      <span className="text-xs text-muted-foreground">{h.p}</span>
                      {h.hv && <span className="text-[11px] uppercase text-muted-foreground">[{h.hv}]</span>}
                    </div>
                    <p className="mt-1 text-xs text-foreground/90">{h.m}</p>
                    {h.sources[0] && (
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                        {h.sources[0].courseName} · {h.sources[0].lessonTitle}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-7"
                      onClick={() => speakText(h.w, 'zh-CN')}
                      aria-label={`Phát âm ${h.w}`}
                    >
                      <Volume2 className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant={showStroke ? 'secondary' : 'ghost'}
                      className="size-7"
                      aria-expanded={showStroke}
                      aria-label={`Thứ tự nét ${h.w}`}
                      onClick={() => setOpenStrokeId(showStroke ? null : h.id)}
                    >
                      <PenTool className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={inSrs ? 'secondary' : 'outline'}
                      onClick={() => onToggleSrs({ id: uid, hskId: h.id, jlptId: '' })}
                    >
                      {inSrs ? 'Đã SRS' : '+ SRS'}
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => onPairWord({ hskId: h.id })}>
                      + Ghép
                    </Button>
                  </div>
                </div>
                {showStroke && <StrokeOrderViewer word={h.w} strokeData={strokeData} compact />}
              </Card>
            );
          })}
        </div>
      )}

      {kindFilter === 'unmapped_jlpt' && (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {filteredUnmappedJlpt.slice(0, visibleCount).map((j, idx) => (
            <Card
              key={j.id}
              className={`flex items-start justify-between gap-3 p-3.5 ${idx >= 10 ? 'deferred-card' : ''}`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-2">
                  <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                    JLPT {j.level}
                  </Badge>
                  <span className="text-lg font-semibold">{j.w}</span>
                  <span className="text-xs text-muted-foreground">{j.r.split(' ')[0]}</span>
                  {j.hv && <span className="text-[11px] uppercase text-muted-foreground">[{j.hv}]</span>}
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{j.m}</p>
                {j.sources[0] && (
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                    {j.sources[0].videoTitle}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-7"
                  onClick={() => speakText(j.w, 'ja-JP')}
                  aria-label={`Phát âm ${j.w}`}
                >
                  <Volume2 className="size-3.5" />
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => onPairWord({ jlptId: j.id })}>
                  + Ghép
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {totalShown === 0 && (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          Không tìm thấy kết quả nào khớp bộ lọc hiện tại.
        </div>
      )}

      {visibleCount < totalShown && (
        <div className="flex justify-center pt-2">
          <Button type="button" variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
            Xem thêm ({Math.min(PAGE_SIZE, totalShown - visibleCount)} / còn {totalShown - visibleCount})
          </Button>
        </div>
      )}
    </section>
  );
}
