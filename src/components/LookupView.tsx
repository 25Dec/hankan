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
  scoreSearchMatch,
  SELECT_CLS,
  type SearchIndex,
} from '@/lib/search';
import { compactVideoLabel } from '@/lib/curriculum';
import { unmappedSrsId } from '@/lib/srs';
import { speakText } from '@/lib/text';
import { HanziStrokeLink } from '@/components/HanziStrokeLink';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

type KindFilter = 'all' | MappingKind | 'unmapped_hsk' | 'unmapped_jlpt';

const PAGE_SIZE = 30;

export interface LookupViewProps {
  index: SearchIndex;
  hskList: HskWord[];
  jlptList: JlptWord[];
  mappings: VocabMapping[];
  srsIds: Set<string>;
  customCount: number;
  externalJump?: { word: string; seq: number } | null;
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
  externalJump,
  onToggleSrs,
  onBulkAddSrs,
}: LookupViewProps) {
  const [query, setQuery] = useState(externalJump?.word ?? '');
  const [hskFilter, setHskFilter] = useState<HskLevel | 'all'>('all');
  const [jlptFilter, setJlptFilter] = useState<JlptLevel | 'all'>('all');
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    if (externalJump) {
      setQuery(externalJump.word);
      setHskFilter('all');
      setJlptFilter('all');
      setKindFilter('all');
      setVisibleCount(PAGE_SIZE);
    }
  }, [externalJump]);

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
    const out: Array<{ item: VocabMapping; score: number }> = [];
    for (const m of mappings) {
      if (kindFilter !== 'all' && m.kind !== kindFilter) continue;
      const h = index.hskMap.get(m.hskId);
      const j = index.jlptMap.get(m.jlptId);
      if (!h || !j) continue;
      if (hskFilter !== 'all' && h.level !== hskFilter) continue;
      if (jlptFilter !== 'all' && j.level !== jlptFilter) continue;
      let score = 0;
      if (tokens.length > 0) {
        const combined = `${index.hskSearch.get(h.id) ?? ''} ${index.jlptSearch.get(j.id) ?? ''}`;
        if (!matchesTokens(combined, tokens)) continue;
        score = scoreSearchMatch(combined, tokens);
      }
      out.push({ item: m, score });
    }
    if (tokens.length > 0) out.sort((a, b) => b.score - a.score);
    return out.map((x) => x.item);
  }, [mappings, kindFilter, hskFilter, jlptFilter, tokens, index]);

  const filteredUnmappedHsk = useMemo(() => {
    if (kindFilter !== 'unmapped_hsk') return [];
    const out: Array<{ item: HskWord; score: number }> = [];
    for (const h of hskList) {
      if (mappedSets.hsk.has(h.id)) continue;
      if (hskFilter !== 'all' && h.level !== hskFilter) continue;
      let score = 0;
      if (tokens.length > 0) {
        const hs = index.hskSearch.get(h.id) ?? '';
        if (!matchesTokens(hs, tokens)) continue;
        score = scoreSearchMatch(hs, tokens);
      }
      out.push({ item: h, score });
    }
    if (tokens.length > 0) out.sort((a, b) => b.score - a.score);
    return out.map((x) => x.item);
  }, [kindFilter, hskList, mappedSets.hsk, hskFilter, tokens, index]);

  const filteredUnmappedJlpt = useMemo(() => {
    if (kindFilter !== 'unmapped_jlpt') return [];
    const out: Array<{ item: JlptWord; score: number }> = [];
    for (const j of jlptList) {
      if (mappedSets.jlpt.has(j.id)) continue;
      if (jlptFilter !== 'all' && j.level !== jlptFilter) continue;
      let score = 0;
      if (tokens.length > 0) {
        const js = index.jlptSearch.get(j.id) ?? '';
        if (!matchesTokens(js, tokens)) continue;
        score = scoreSearchMatch(js, tokens);
      }
      out.push({ item: j, score });
    }
    if (tokens.length > 0) out.sort((a, b) => b.score - a.score);
    return out.map((x) => x.item);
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
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Tra cứu</h1>
        <span className="text-xs text-muted-foreground tabular-nums">
          {totalShown.toLocaleString('vi-VN')} mục
        </span>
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
            placeholder="Tra Hán tự (热/熱, 学习), Pinyin, Kana/Romaji, nghĩa Việt hoặc English..."
            aria-label="Tìm kiếm từ vựng song song"
            className="h-11 pl-9 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap">
          <select
            aria-label="Lọc cấp độ HSK"
            value={hskFilter}
            onChange={(e) => {
              setHskFilter(e.target.value as HskLevel | 'all');
              resetPaging();
            }}
            className={`${SELECT_CLS} h-10 w-full sm:w-auto`}
          >
            <option value="all">HSK: Tất cả</option>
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
            className={`${SELECT_CLS} h-10 w-full sm:w-auto`}
          >
            <option value="all">JLPT: Tất cả</option>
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
            className={`${SELECT_CLS} h-10 w-full sm:w-auto`}
          >
            <option value="all">Loại: Tất cả</option>
            <option value="cognate">Đồng gốc (Cognate)</option>
            <option value="false_friend">Bẫy chữ (False Friend)</option>
            <option value="semantic">Cùng nghĩa (Semantic)</option>
            {customCount > 0 && <option value="custom">Tùy chỉnh</option>}
            <option value="unmapped_hsk">Chưa map — HSK</option>
            <option value="unmapped_jlpt">Chưa map — JLPT N5–N2</option>
          </select>

          {kindFilter !== 'unmapped_hsk' && kindFilter !== 'unmapped_jlpt' && unaddedMappings.length > 0 && (
            <Button
              type="button"
              size="sm"
              className="h-10 w-full justify-center sm:ml-auto sm:w-auto"
              onClick={() => onBulkAddSrs(unaddedMappings.slice(0, 20))}
            >
              <Plus className="size-3.5" />
              Thêm {Math.min(20, unaddedMappings.length)} SRS
            </Button>
          )}

          {hasFilters && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="col-span-2 h-9 w-full justify-center sm:col-span-1 sm:w-auto"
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
        </div>
      </div>

      {/* Mapped bilingual dictionary sheet */}
      {kindFilter !== 'unmapped_hsk' && kindFilter !== 'unmapped_jlpt' && filteredMappings.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="hidden grid-cols-2 border-b border-border bg-muted/60 text-[11px] font-semibold uppercase tracking-wide md:grid">
            <div className="px-4 py-2.5 text-zh">Tiếng Trung · HSK</div>
            <div className="border-l border-border-subtle px-4 py-2.5 text-ja">Tiếng Nhật · JLPT N5–N2</div>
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
                  <div className="grid md:grid-cols-2">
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
                            <span className="text-[11px] font-semibold text-zh/80">{h.level}</span>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            onClick={() => speakText(h.w, 'zh-CN')}
                            aria-label={`Phát âm tiếng Trung ${h.w}`}
                            className="size-7 [@media(pointer:coarse)]:size-10 shrink-0 text-zh hover:bg-zh-soft"
                          >
                            <Volume2 className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant={inSrs ? 'secondary' : 'outline'}
                            className={`h-7 [@media(pointer:coarse)]:min-h-10 px-2 text-[11px] ${
                              inSrs
                                ? 'border border-ok-border bg-ok-soft text-ok hover:bg-ok-soft/80'
                                : ''
                            }`}
                            onClick={() => onToggleSrs(m)}
                          >
                            {inSrs ? (
                              <>
                                <Check className="size-3" />
                                Đã SRS
                              </>
                            ) : (
                              <>
                                <Plus className="size-3" />
                                SRS
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                      <p className="mt-0.5 text-sm leading-snug text-foreground">{h.m}</p>
                      {h.mEn && (
                        <p className="line-clamp-1 text-xs text-muted-foreground" title={h.mEn}>
                          {h.mEn}
                        </p>
                      )}
                      {h.sources[0] && (
                        <p className="truncate text-[11px] text-muted-foreground">
                          {h.sources[0].courseName} · {h.sources[0].moduleTitle}
                        </p>
                      )}
                    </div>

                    {/* Japanese column */}
                    <div className="flex min-w-0 flex-col gap-1 border-t border-border-subtle px-4 py-3.5 md:border-l md:border-t-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <HanziStrokeLink
                              text={j.w}
                              lang="ja"
                              className="text-[24px] font-bold leading-none tracking-tight text-ja"
                            />
                            <span className="truncate text-xs font-medium text-foreground/80" title={j.r}>
                              {j.r}
                            </span>
                            <span className="text-[11px] font-semibold text-ja/80">JLPT {j.level}</span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <Badge variant="outline" className={`text-[11px] ${meta.badgeClass}`}>
                              {isFF && <AlertTriangle className="size-3" />}
                              {meta.label}
                            </Badge>
                          </div>
                        </div>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => speakText(j.w, 'ja-JP')}
                          aria-label={`Phát âm tiếng Nhật ${j.w}`}
                          className="size-7 [@media(pointer:coarse)]:size-10 shrink-0 text-ja hover:bg-ja-soft"
                        >
                          <Volume2 className="size-3.5" />
                        </Button>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-sm leading-snug text-foreground">{j.m}</p>
                      {j.mEn && (
                        <p className="line-clamp-1 text-xs text-muted-foreground" title={j.mEn}>
                          {j.mEn}
                        </p>
                      )}
                      {j.sources[0] && (
                        <a
                          href={j.sources[0].videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-6 max-w-full min-w-0 items-center gap-1 py-0.5 text-[11px] text-ja hover:underline"
                          title={j.sources[0].videoTitle}
                        >
                          <ExternalLink className="size-3 shrink-0" />
                          <span className="min-w-0 truncate">{compactVideoLabel(j.sources[0].videoTitle)}</span>
                        </a>
                      )}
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
                      <Badge variant="zh" className="text-[11px]">
                        {h.level}
                      </Badge>
                      <Badge variant="outline" className="text-[11px]">
                        Chưa map JLPT
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-sm text-foreground">{h.m}</p>
                    {h.mEn && (
                      <p className="line-clamp-1 text-xs text-muted-foreground" title={h.mEn}>
                        {h.mEn}
                      </p>
                    )}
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
                  <HanziStrokeLink text={j.w} lang="ja" className="text-[22px] font-bold leading-none text-ja" />
                  <span className="text-xs text-foreground/80">{j.r}</span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <Badge variant="ja" className="text-[11px]">
                    JLPT {j.level}
                  </Badge>
                </div>
                <p className="mt-1.5 line-clamp-2 text-sm text-foreground">{j.m}</p>
                {j.mEn && (
                  <p className="line-clamp-1 text-xs text-muted-foreground" title={j.mEn}>
                    {j.mEn}
                  </p>
                )}
                {j.sources[0] && (
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground" title={j.sources[0].videoTitle}>
                    {compactVideoLabel(j.sources[0].videoTitle)}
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
