'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  ExternalLink,
  Home,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import type {
  HskWord,
  JlptWord,
  KanjiAtlasDataset,
  KanjiAtlasEntry,
} from '@/types/vocab';
import { getCachedKanjiAtlas, loadKanjiAtlas } from '@/lib/linear-path';
import { kanjiStrokeOrderUrl, strokeOrderUrl } from '@/lib/stroke-order';
import { kanaToRomaji, speakText, stripDiacritics } from '@/lib/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface HanziAtlasViewProps {
  hskList: HskWord[];
  jlptList: JlptWord[];
  initialChar?: string | null;
  onLookupWord: (word: string) => void;
}

type BuildScope = 'all' | 'n5_n2' | 'n1';

export function HanziAtlasView({
  hskList,
  jlptList,
  initialChar,
  onLookupWord,
}: HanziAtlasViewProps) {
  const [atlas, setAtlas] = useState<KanjiAtlasDataset | null>(() => getCachedKanjiAtlas());
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeChar, setActiveChar] = useState<string>(() => initialChar || '西');
  const [trail, setTrail] = useState<string[]>(() => [initialChar || '西']);
  const [search, setSearch] = useState('');
  const [buildScope, setBuildScope] = useState<BuildScope>('all');
  const [showAllBuilds, setShowAllBuilds] = useState(false);

  useEffect(() => {
    if (atlas) return;
    let alive = true;
    loadKanjiAtlas()
      .then((data) => {
        if (alive) setAtlas(data);
      })
      .catch((err) => {
        if (alive) setLoadError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      alive = false;
    };
  }, [atlas]);

  const entryByKanji = useMemo(() => {
    const map = new Map<string, KanjiAtlasEntry>();
    if (!atlas) return map;
    for (const e of atlas.entries) map.set(e.k, e);
    return map;
  }, [atlas]);

  const resolveChar = (raw: string): string | null => {
    if (!atlas) return null;
    const ch = raw.trim();
    if (!ch) return null;
    if (entryByKanji.has(ch)) return ch;
    const mapped = atlas.simpToKanji[ch];
    if (mapped && entryByKanji.has(mapped)) return mapped;
    // If multi-char word passed, try first CJK character
    for (const c of [...ch]) {
      if (entryByKanji.has(c)) return c;
      const m = atlas.simpToKanji[c];
      if (m && entryByKanji.has(m)) return m;
    }
    return null;
  };

  useEffect(() => {
    if (!initialChar || !atlas) return;
    const resolved = resolveChar(initialChar);
    if (resolved && resolved !== activeChar) {
      setActiveChar(resolved);
      setTrail([resolved]);
      setShowAllBuilds(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialChar, atlas]);

  const focusChar = (ch: string, resetTrail = false) => {
    const resolved = resolveChar(ch);
    if (!resolved) return;
    setActiveChar(resolved);
    setShowAllBuilds(false);
    setSearch('');
    setTrail((prev) => {
      if (resetTrail) return [resolved];
      const existingIdx = prev.indexOf(resolved);
      if (existingIdx >= 0) return prev.slice(0, existingIdx + 1);
      return [...prev.slice(-6), resolved];
    });
  };

  const searchIndex = useMemo(() => {
    if (!atlas) return [];
    return atlas.entries.map((e) => ({
      e,
      hay: [
        e.k,
        e.simp ?? '',
        e.trad ?? '',
        ...(e.variants ?? []),
        stripDiacritics(e.p ?? ''),
        e.on,
        e.kun,
        kanaToRomaji(`${e.on} ${e.kun}`),
        stripDiacritics(e.m),
      ]
        .join(' ')
        .toLowerCase(),
    }));
  }, [atlas]);

  const searchHits = useMemo(() => {
    const q = stripDiacritics(search.trim());
    if (!q || !atlas) return [];
    const exact = resolveChar(search.trim());
    const scored: Array<{ e: KanjiAtlasEntry; score: number }> = [];
    for (const item of searchIndex) {
      if (item.e.k === exact) {
        scored.push({ e: item.e, score: 100 });
        continue;
      }
      if (!item.hay.includes(q)) continue;
      const pToken = stripDiacritics(item.e.p ?? '');
      const mTokens = stripDiacritics(item.e.m).split(/[\s,;/()]+/);
      const score = pToken === q ? 50 : mTokens.includes(q) ? 40 : 10;
      scored.push({ e: item.e, score });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 12).map((x) => x.e);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, searchIndex, atlas]);

  const current = entryByKanji.get(activeChar) ?? atlas?.entries[0] ?? null;

  const filteredBuilds = useMemo(() => {
    if (!current) return [];
    return current.builds.filter((b) => {
      const target = entryByKanji.get(b.k);
      if (!target) return false;
      if (buildScope === 'n5_n2') return target.l !== 'N1';
      if (buildScope === 'n1') return target.l === 'N1';
      return true;
    });
  }, [current, buildScope, entryByKanji]);

  const visibleBuilds = showAllBuilds ? filteredBuilds : filteredBuilds.slice(0, 12);

  // Bilingual compound words containing the focused character (or its simplified/traditional variant)
  const compounds = useMemo(() => {
    if (!current) return { hsk: [] as HskWord[], jlpt: [] as JlptWord[] };
    const forms = new Set<string>([current.k]);
    if (current.simp) forms.add(current.simp);
    if (current.trad) forms.add(current.trad);
    const hasForm = (w: string) => {
      for (const f of forms) {
        if (w.includes(f)) return true;
      }
      return false;
    };
    const hsk = hskList.filter((w) => hasForm(w.w) || (w.trad ? hasForm(w.trad) : false)).slice(0, 24);
    const jlpt = jlptList.filter((w) => hasForm(w.w)).slice(0, 24);
    return { hsk, jlpt };
  }, [current, hskList, jlptList]);

  if (loadError) {
    return (
      <div role="alert" className="rounded-xl border border-zh-border bg-zh-soft p-4 text-sm text-zh">
        Lỗi tải Bản đồ Hán tự: {loadError}
      </div>
    );
  }

  if (!atlas || !current) {
    return (
      <div className="py-20 text-center text-sm text-muted-foreground">
        Đang nạp Bản đồ Hán tự (2.229 chữ)...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="space-y-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          Bản đồ Hán tự
        </h1>

        {/* Offline Omnibox Search */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchHits.length > 0) {
                e.preventDefault();
                focusChar(searchHits[0].k, true);
              }
            }}
            placeholder="Tìm Hán tự (西, 学/學), Pinyin (xi), On/Kun (nishi), nghĩa Việt..."
            aria-label="Tìm chữ trong Bản đồ Hán tự"
            className="h-10 pr-9 pl-9 text-sm"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Xóa tìm kiếm"
              className="absolute top-1/2 right-2.5 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}

          {search.trim().length > 0 && (
            <div className="absolute top-full right-0 left-0 z-20 mt-1 max-h-72 overflow-y-auto rounded-lg border border-border bg-popover p-1 shadow-md">
              {searchHits.length === 0 ? (
                <p className="px-3 py-2.5 text-xs text-muted-foreground">
                  Không tìm thấy chữ Hán khớp từ khóa &ldquo;{search.trim()}&rdquo;.
                </p>
              ) : (
                searchHits.map((hit) => (
                  <button
                    key={hit.k}
                    type="button"
                    onClick={() => focusChar(hit.k, true)}
                    className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left hover:bg-muted"
                  >
                    <span className="flex min-w-0 items-baseline gap-2.5">
                      <span className="text-xl font-bold text-ja">{hit.k}</span>
                      {hit.simp && hit.simp !== hit.k && (
                        <span className="text-sm font-semibold text-zh">({hit.simp})</span>
                      )}
                      <span className="truncate text-xs font-medium text-foreground">
                        {hit.m.replace(/\s*##\s*/g, '; ')}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5 text-[11px] tabular-nums text-muted-foreground">
                      {hit.hskL && <span className="font-semibold text-zh">{hit.hskL}</span>}
                      <span className="font-semibold text-ja">{hit.l}</span>
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Chineasy-style Quick Root Radical Explorer */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-semibold text-muted-foreground">Bộ gốc:</span>
          {atlas.rootRadicals.map((rad) => {
            const isActive = current.k === rad;
            return (
              <button
                key={rad}
                type="button"
                onClick={() => focusChar(rad, true)}
                className={`inline-flex h-7 min-w-7 items-center justify-center rounded-md border px-2 text-xs font-bold transition-colors ${
                  isActive
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-foreground/85 hover:border-primary/50 hover:bg-muted'
                }`}
              >
                {rad}
              </button>
            );
          })}
        </div>

        {/* Breadcrumb trail (Chineasy style) */}
        <nav aria-label="Lịch sử duyệt Bản đồ Hán tự" className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
          <button
            type="button"
            onClick={() => focusChar('西', true)}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-muted hover:text-foreground"
          >
            <Home className="size-3" />
            <span>Bản đồ</span>
          </button>
          {trail.map((ch, idx) => (
            <span key={`${ch}-${idx}`} className="inline-flex items-center gap-1">
              <ChevronRight className="size-3 opacity-60" />
              <button
                type="button"
                onClick={() => focusChar(ch)}
                className={`rounded px-1.5 py-0.5 font-semibold ${
                  idx === trail.length - 1
                    ? 'bg-accent text-primary'
                    : 'hover:bg-muted hover:text-foreground'
                }`}
              >
                {ch}
              </button>
            </span>
          ))}
        </nav>
      </header>

      {/* 1. 3-Tier Interactive Decomposition Tree (Cấu tạo từ -> Chữ đang xem -> Tạo ra chữ mới) */}
      <section
        id="atlas-tree"
        data-toc-label="Cây cấu tạo 3 tầng"
        className="scroll-mt-20 rounded-xl border border-border bg-card p-4 sm:p-5"
      >
        <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.15fr)_auto_minmax(0,1.25fr)] md:items-center md:gap-3">
          {/* LEFT TIER: Built From (Components) */}
          <div className="space-y-2">
            <h2 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
              Cấu tạo từ ({current.comps.length})
            </h2>
            {current.comps.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
                Chữ gốc / bộ thủ cơ bản
                {current.variants && current.variants.length > 0 && (
                  <div className="mt-1 font-medium text-foreground">
                    Biến thể: {current.variants.join(' · ')}
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 md:grid-cols-1">
                {current.comps.map((c) => {
                  const target = entryByKanji.get(c.k);
                  const clickable = Boolean(target);
                  return (
                    <button
                      key={`${c.k}-${c.raw ?? ''}`}
                      type="button"
                      disabled={!clickable}
                      onClick={() => clickable && focusChar(c.k)}
                      className={`flex items-center gap-2.5 rounded-lg border border-border bg-background px-3 py-2 text-left transition-colors ${
                        clickable
                          ? 'hover:border-primary/60 hover:bg-muted/60 cursor-pointer'
                          : 'opacity-70 cursor-default'
                      }`}
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border-subtle bg-muted/50 text-xl font-bold text-foreground">
                        {c.raw ?? c.k}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-bold text-foreground">
                          {(target?.m || c.k).replace(/\s*##\s*/g, '; ')}
                        </span>
                        <span className="block truncate text-[11px] text-muted-foreground">
                          {c.raw && c.raw !== c.k
                            ? `Dạng của ${c.k}`
                            : target
                              ? `${target.l} · ${target.st} nét`
                              : 'Thành phần'}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Left Connector Arrow */}
          <div className="hidden items-center justify-center text-muted-foreground/60 md:flex" aria-hidden="true">
            <ArrowRight className="size-4" />
          </div>

          {/* CENTER TIER: Focused Character Card */}
          <div className="rounded-xl border-2 border-primary/40 bg-background p-4 text-center">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                <Badge variant="ja" className="tabular-nums">{current.l}</Badge>
                {current.hskL && <Badge variant="zh">{current.hskL}</Badge>}
              </div>
              <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
                {current.st} nét{current.freq ? ` · #${current.freq}` : ''}
              </span>
            </div>

            <div className="my-3 flex items-baseline justify-center gap-2">
              <span className="text-6xl leading-none font-extrabold text-foreground">
                {current.k}
              </span>
              {current.simp && current.simp !== current.k && (
                <span className="text-2xl font-bold text-zh" title="Giản thể (HSK)">
                  {current.simp}
                </span>
              )}
            </div>

            <p className="text-sm font-bold text-foreground">{current.m.replace(/\s*##\s*/g, '; ')}</p>

            {/* Bilingual Readings */}
            <div className="mt-3 space-y-1 rounded-lg border border-border-subtle bg-muted/40 p-2.5 text-left text-xs">
              {current.p && (
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate">
                    <strong className="text-zh">Pinyin:</strong> {current.p}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakText(current.simp || current.k, 'zh-CN')}
                    aria-label={`Nghe tiếng Trung ${current.k}`}
                    className="inline-flex size-6 shrink-0 items-center justify-center rounded text-zh hover:bg-zh-soft"
                  >
                    <Volume2 className="size-3.5" />
                  </button>
                </div>
              )}
              {current.on && (
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate">
                    <strong className="text-ja">On:</strong> {current.on}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakText(current.k, 'ja-JP')}
                    aria-label={`Nghe tiếng Nhật ${current.k}`}
                    className="inline-flex size-6 shrink-0 items-center justify-center rounded text-ja hover:bg-ja-soft"
                  >
                    <Volume2 className="size-3.5" />
                  </button>
                </div>
              )}
              {current.kun && (
                <div className="truncate">
                  <strong className="text-ja">Kun:</strong> {current.kun}
                </div>
              )}
            </div>

            {/* External stroke order links */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold">
              <a
                href={strokeOrderUrl(current.simp || current.k)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-zh-border bg-zh-soft/60 px-2 py-1 text-zh hover:bg-zh-soft"
              >
                Nét Trung <ExternalLink className="size-3" />
              </a>
              <a
                href={kanjiStrokeOrderUrl(current.k)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-ja-border bg-ja-soft/60 px-2 py-1 text-ja hover:bg-ja-soft"
              >
                Nét Nhật <ExternalLink className="size-3" />
              </a>
            </div>
          </div>

          {/* Right Connector Arrow */}
          <div className="hidden items-center justify-center text-muted-foreground/60 md:flex" aria-hidden="true">
            <ArrowRight className="size-4" />
          </div>

          {/* RIGHT TIER: Builds (Derived Kanji + TheKanjiMap shared On'yomi badges) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <h2 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                Tạo ra chữ mới ({filteredBuilds.length})
              </h2>
              {current.builds.length > 0 && (
                <div className="flex items-center gap-1">
                  {([
                    ['all', 'Tất cả'],
                    ['n5_n2', 'N5–N2'],
                    ['n1', 'N1'],
                  ] as const).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setBuildScope(key);
                        setShowAllBuilds(false);
                      }}
                      className={`rounded px-1.5 py-0.5 text-[10.5px] font-semibold ${
                        buildScope === key
                          ? 'bg-accent text-primary'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {filteredBuilds.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
                Không có chữ phái sinh trong phạm vi đang lọc.
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-2">
                  {visibleBuilds.map((edge) => {
                    const child = entryByKanji.get(edge.k);
                    if (!child) return null;
                    return (
                      <button
                        key={edge.k}
                        type="button"
                        onClick={() => focusChar(edge.k)}
                        className="group flex flex-col gap-1 rounded-lg border border-border bg-background p-2 text-left transition-colors hover:border-primary/60 hover:bg-muted/60"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xl font-bold text-ja group-hover:text-primary">
                            {child.k}
                          </span>
                          <span className="text-[10px] font-semibold tabular-nums text-muted-foreground">
                            {child.l}
                          </span>
                        </div>
                        <span className="truncate text-[11px] font-medium text-foreground/85">
                          {child.m.replace(/\s*##\s*/g, '; ')}
                        </span>
                        {edge.sharedOn && edge.sharedOn.length > 0 && (
                          <span
                            title="Cùng âm On'yomi với chữ gốc"
                            className="inline-flex w-fit items-center rounded bg-ok-soft px-1.5 py-0.5 text-[10px] font-bold text-ok"
                          >
                            On: {edge.sharedOn.slice(0, 2).join('·')}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                {filteredBuilds.length > 12 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 w-full text-xs"
                    onClick={() => setShowAllBuilds((v) => !v)}
                  >
                    {showAllBuilds
                      ? 'Thu gọn'
                      : `Xem tất cả ${filteredBuilds.length} chữ phái sinh`}
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Detailed Meaning */}
      {current.d && (
        <section
          id="atlas-detail"
          data-toc-label="Nghĩa chi tiết"
          className="scroll-mt-20 space-y-2 border-t border-border-subtle pt-5"
        >
          <h2 className="text-base font-bold text-foreground">Nghĩa chi tiết · {current.k}</h2>
          <p className="whitespace-pre-line rounded-lg border border-border-subtle bg-muted/30 p-3.5 text-xs leading-relaxed text-foreground/90">
            {current.d}
          </p>
        </section>
      )}

      {/* 3. Bilingual Compound Words (HSK 1-6 <-> JLPT N5-N2) */}
      <section
        id="atlas-compounds"
        data-toc-label="Từ ghép song ngữ"
        className="scroll-mt-20 space-y-3 border-t border-border-subtle pt-5"
      >
        <h2 className="text-base font-bold text-foreground">
          Từ ghép song ngữ chứa &ldquo;{current.k}&rdquo;
          {current.simp && current.simp !== current.k ? ` / "${current.simp}"` : ''}
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* HSK Compounds */}
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border-subtle px-4 py-2.5">
              <span className="text-xs font-bold text-zh">Tiếng Trung · HSK 1–6</span>
              <span className="text-[11px] tabular-nums text-muted-foreground">
                {compounds.hsk.length} từ
              </span>
            </div>
            {compounds.hsk.length === 0 ? (
              <p className="p-4 text-xs text-muted-foreground">Chưa có từ ghép HSK chứa chữ này.</p>
            ) : (
              <div className="divide-y divide-border-subtle">
                {compounds.hsk.map((w) => (
                  <div key={w.id} className="flex items-center justify-between gap-2 px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => onLookupWord(w.w)}
                      className="min-w-0 flex-1 text-left hover:underline"
                    >
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-base font-bold text-zh">{w.w}</span>
                        <span className="text-xs text-muted-foreground">{w.p}</span>
                        <span className="text-[10.5px] font-semibold text-zh/80">{w.level}</span>
                      </div>
                      <p className="truncate text-xs text-foreground/85">{w.m}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => speakText(w.w, 'zh-CN')}
                      aria-label={`Nghe ${w.w}`}
                      className="inline-flex size-7 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-zh"
                    >
                      <Volume2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* JLPT Compounds */}
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border-subtle px-4 py-2.5">
              <span className="text-xs font-bold text-ja">Tiếng Nhật · JLPT N5–N2</span>
              <span className="text-[11px] tabular-nums text-muted-foreground">
                {compounds.jlpt.length} từ
              </span>
            </div>
            {compounds.jlpt.length === 0 ? (
              <p className="p-4 text-xs text-muted-foreground">Chưa có từ ghép JLPT chứa chữ này.</p>
            ) : (
              <div className="divide-y divide-border-subtle">
                {compounds.jlpt.map((w) => (
                  <div key={w.id} className="flex items-center justify-between gap-2 px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => onLookupWord(w.w)}
                      className="min-w-0 flex-1 text-left hover:underline"
                    >
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-base font-bold text-ja">{w.w}</span>
                        {w.r !== w.w && <span className="text-xs text-muted-foreground">{w.r}</span>}
                        <span className="text-[10.5px] font-semibold text-ja/80">JLPT {w.level}</span>
                      </div>
                      <p className="truncate text-xs text-foreground/85">{w.m}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => speakText(w.r || w.w, 'ja-JP')}
                      aria-label={`Nghe ${w.w}`}
                      className="inline-flex size-7 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-ja"
                    >
                      <Volume2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
