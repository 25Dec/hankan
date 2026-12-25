'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ExternalLink,
  Plus,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import type {
  HskLevel,
  HskWord,
  JlptLevel,
  JlptWord,
  MappingKind,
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
import { unmappedSrsId } from '@/lib/srs';
import { speakText } from '@/lib/text';
import { HanziStrokeLink } from '@/components/HanziStrokeLink';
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
  customCount: number;
  externalQuery?: string;
  onToggleSrs: (mapping: Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>) => void;
  onBulkAddSrs: (mappings: Array<Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>>) => void;
}

export function LookupView({
  index,
  hskList,
  jlptList,
  mappings,
  srsIds,
  customCount,
  externalQuery,
  onToggleSrs,
  onBulkAddSrs,
}: LookupViewProps) {
  const [query, setQuery] = useState(externalQuery ?? '');
  const [hskFilter, setHskFilter] = useState<HskLevel | 'all'>('all');
  const [jlptFilter, setJlptFilter] = useState<JlptLevel | 'all'>('all');
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    if (externalQuery !== undefined) {
      setQuery(externalQuery);
      setHskFilter('all');
      setJlptFilter('all');
      setKindFilter('all');
      setVisibleCount(PAGE_SIZE);
    }
  }, [externalQuery]);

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

  const hasFilters = Boolean(query || hskFilter !== 'all' || jlptFilter !== 'all' || kindFilter !== 'all');
  const totalShown =
    kindFilter === 'unmapped_hsk'
      ? filteredUnmappedHsk.length
      : kindFilter === 'unmapped_jlpt'
        ? filteredUnmappedJlpt.length
        : filteredMappings.length;

  return (
    <section className="flex flex-col gap-4">
      {/* Header & unified dictionary search sheet */}
      <header className="flex flex-col gap-1">
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Tra cứu từ điển song ngữ</h1>
      </header>

      <div className="flex flex-col gap-2.5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              resetPaging();
            }}
            placeholder="Tra Hán tự (热/熱, 学习), Pinyin (re, xuexi), Kana/Romaji (netsu, gakkou), nghĩa Việt..."
            aria-label="Tìm kiếm từ vựng song song"
            className="h-11 pl-9 text-sm"
          />
        </div>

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
            <option value="false_friend">Bẫy chữ (False Friend)</option>
            <option value="semantic">Cùng nghĩa (Semantic)</option>
            {customCount > 0 && <option value="custom">Tùy chỉnh</option>}
            <option value="unmapped_hsk">Chưa map — HSK</option>
            <option value="unmapped_jlpt">Chưa map — JLPT N5–N4</option>
          </select>

          {hasFilters && (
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
              <X className="size-3.5" />
              Xóa lọc
            </Button>
          )}

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {totalShown.toLocaleString('vi-VN')} mục
            </span>
            {kindFilter !== 'unmapped_hsk' && kindFilter !== 'unmapped_jlpt' && unaddedMappings.length > 0 && (
              <>
                <Button type="button" size="sm" onClick={() => onBulkAddSrs(unaddedMappings.slice(0, 20))}>
                  <Plus className="size-3.5" />
                  Thêm {Math.min(20, unaddedMappings.length)} SRS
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
      </div>

      {/* Mapped bilingual dictionary sheet */}
      {kindFilter !== 'unmapped_hsk' && kindFilter !== 'unmapped_jlpt' && filteredMappings.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1fr)_168px] border-b border-border bg-muted/60 text-[11px] font-semibold uppercase tracking-wide lg:grid">
            <div className="px-4 py-2.5 text-zh">Tiếng Trung · HSK</div>
            <div className="border-l border-border-subtle px-4 py-2.5 text-ja">Tiếng Nhật · JLPT N5–N4</div>
            <div className="border-l border-border-subtle px-4 py-2.5 text-right text-muted-foreground">
              Quan hệ &amp; SRS
            </div>
          </div>

          <div className="divide-y divide-border-subtle">
            {filteredMappings.slice(0, visibleCount).map((m, idx) => {
              const h = index.hskMap.get(m.hskId)!;
              const j = index.jlptMap.get(m.jlptId)!;
              const inSrs = srsIds.has(m.id);
              const meta = KIND_META[m.kind];
              const isFF = m.kind === 'false_friend';

              return (
                <article
                  key={m.id}
                  className={idx >= 12 ? 'deferred-card' : undefined}
                >
                  <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_168px]">
                    {/* Chinese column */}
                    <div className="flex min-w-0 flex-col gap-1 px-4 py-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <HanziStrokeLink text={h.w} className="text-[24px] font-bold leading-none tracking-tight text-zh" />
                            {h.trad && h.trad !== h.w && (
                              <span className="text-xs text-muted-foreground">({h.trad})</span>
                            )}
                            <span className="text-xs font-medium text-foreground/80">{h.p}</span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <Badge variant="zh" className="text-[10px]">
                              {h.level}
                            </Badge>
                          </div>
                        </div>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => speakText(h.w, 'zh-CN')}
                          aria-label={`Phát âm tiếng Trung ${h.w}`}
                          className="size-7 shrink-0 text-zh hover:bg-zh-soft"
                        >
                          <Volume2 className="size-3.5" />
                        </Button>
                      </div>
                      <p className="mt-0.5 text-sm leading-snug text-foreground">{h.m}</p>
                      {h.sources[0] && (
                        <p className="truncate text-[11px] text-muted-foreground">
                          {h.sources[0].courseName} · {h.sources[0].moduleTitle}
                        </p>
                      )}
                    </div>

                    {/* Japanese column */}
                    <div className="flex min-w-0 flex-col gap-1 border-t border-border-subtle px-4 py-3.5 lg:border-l lg:border-t-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="text-[24px] font-bold leading-none tracking-tight text-ja">
                              {j.w}
                            </span>
                            <span className="truncate text-xs font-medium text-foreground/80" title={j.r}>
                              {j.r.split(' ').slice(0, 3).join(' · ')}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <Badge variant="ja" className="text-[10px]">
                              JLPT {j.level}
                            </Badge>
                          </div>
                        </div>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => speakText(j.w, 'ja-JP')}
                          aria-label={`Phát âm tiếng Nhật ${j.w}`}
                          className="size-7 shrink-0 text-ja hover:bg-ja-soft"
                        >
                          <Volume2 className="size-3.5" />
                        </Button>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-sm leading-snug text-foreground">{j.m}</p>
                      {j.sources[0] && (
                        <a
                          href={j.sources[0].videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex max-w-full min-w-0 items-center gap-1 text-[11px] text-ja hover:underline"
                        >
                          <ExternalLink className="size-3 shrink-0" />
                          <span className="min-w-0 truncate">{j.sources[0].videoTitle}</span>
                        </a>
                      )}
                    </div>

                    {/* Relation & actions */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle px-4 py-3 lg:flex-col lg:items-end lg:justify-between lg:border-l lg:border-t-0">
                      <Badge variant="outline" className={meta.badgeClass}>
                        {isFF && <AlertTriangle className="size-3" />}
                        {meta.label}
                      </Badge>

                      <div className="flex items-center gap-1 lg:flex-col lg:items-end lg:gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant={inSrs ? 'secondary' : 'outline'}
                          className={
                            inSrs
                              ? 'border border-ok-border bg-ok-soft text-ok hover:bg-ok-soft/80'
                              : ''
                          }
                          onClick={() => onToggleSrs(m)}
                        >
                          {inSrs ? (
                            <>
                              <Check className="size-3.5" />
                              Đã SRS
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
                  </div>

                  {/* Full-border false-friend warning note */}
                  {(isFF || m.note) && (
                    <div className="px-4 pb-3">
                      <div
                        className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                          isFF
                            ? 'border-warn-border bg-warn-soft text-warn'
                            : 'border-border-subtle bg-muted/40 text-muted-foreground'
                        }`}
                      >
                        {isFF && <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />}
                        <span className="leading-relaxed">
                          {m.note ||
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

      {/* Unmapped HSK ledger */}
      {kindFilter === 'unmapped_hsk' && filteredUnmappedHsk.length > 0 && (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {filteredUnmappedHsk.slice(0, visibleCount).map((h, idx) => {
            const uid = unmappedSrsId(h.id);
            const inSrs = srsIds.has(uid);
            return (
              <Card
                key={h.id}
                className={`flex flex-col gap-2.5 p-4 ${idx >= 12 ? 'deferred-card' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <HanziStrokeLink text={h.w} className="text-[22px] font-bold leading-none text-zh" />
                      {h.trad && h.trad !== h.w && <span className="text-xs text-muted-foreground">({h.trad})</span>}
                      <span className="text-xs text-foreground/80">{h.p}</span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Badge variant="zh" className="text-[10px]">
                        {h.level}
                      </Badge>
                      <Badge variant="outline" className="text-[10px]">
                        Chưa map JLPT
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-sm text-foreground">{h.m}</p>
                    {h.sources[0] && (
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                        {h.sources[0].courseName} · {h.sources[0].lessonTitle}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-7 text-zh hover:bg-zh-soft"
                        onClick={() => speakText(h.w, 'zh-CN')}
                        aria-label={`Phát âm ${h.w}`}
                      >
                        <Volume2 className="size-3.5" />
                      </Button>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant={inSrs ? 'secondary' : 'outline'}
                        className={inSrs ? 'border border-ok-border bg-ok-soft text-ok' : ''}
                        onClick={() => onToggleSrs({ id: uid, hskId: h.id, jlptId: '' })}
                      >
                        {inSrs ? 'Đã SRS' : '+ SRS'}
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Unmapped JLPT ledger */}
      {kindFilter === 'unmapped_jlpt' && filteredUnmappedJlpt.length > 0 && (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {filteredUnmappedJlpt.slice(0, visibleCount).map((j, idx) => (
            <Card
              key={j.id}
              className={`flex items-start justify-between gap-3 p-4 ${idx >= 12 ? 'deferred-card' : ''}`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-[22px] font-bold leading-none text-ja">{j.w}</span>
                  <span className="text-xs text-foreground/80">{j.r.split(' ')[0]}</span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <Badge variant="ja" className="text-[10px]">
                    JLPT {j.level}
                  </Badge>
                </div>
                <p className="mt-1.5 line-clamp-2 text-sm text-foreground">{j.m}</p>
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
                  className="size-7 text-ja hover:bg-ja-soft"
                  onClick={() => speakText(j.w, 'ja-JP')}
                  aria-label={`Phát âm ${j.w}`}
                >
                  <Volume2 className="size-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {totalShown === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          Không tìm thấy mục nào khớp bộ lọc hiện tại.
        </div>
      )}

      {visibleCount < totalShown && (
        <div className="flex justify-center pt-1">
          <Button type="button" variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
            Xem thêm ({Math.min(PAGE_SIZE, totalShown - visibleCount)} / còn{' '}
            {(totalShown - visibleCount).toLocaleString('vi-VN')})
          </Button>
        </div>
      )}
    </section>
  );
}
