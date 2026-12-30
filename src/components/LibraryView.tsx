'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, ChevronLeft, ExternalLink, Folder, Volume2 } from 'lucide-react';
import type {
  GrammarEntry,
  HanziiPremiumIndex,
  HanziiPremiumTopicMeta,
  HanziiPremiumWord,
  HskGrammarEntry,
  HskLevel,
  JlptGrammarLevel,
  JpExtrasDataset,
  KanjiEntry,
  KanjiJlptLevel,
  SpecializedIndex,
  SpecializedTopicMeta,
  SpecializedWord,
} from '@/types/vocab';
import {
  HIRAGANA_DAKUON,
  HIRAGANA_GOJUUON,
  HIRAGANA_YOUON,
  KATAKANA_DAKUON,
  KATAKANA_GOJUUON,
  KATAKANA_YOUON,
  type KanaRow,
} from '@/lib/kana';
import { isHskStructureLine, loadGrammarBundle, previewHskGrammarLines } from '@/lib/curriculum';
import { HSK_LEVELS, JLPT_GRAMMAR_LEVELS, KANJI_JLPT_LEVELS } from '@/lib/search';
import { kanjiStrokeOrderUrl } from '@/lib/stroke-order';
import { kanaToRomaji, speakText, stripDiacritics } from '@/lib/text';
import { HanziStrokeLink } from '@/components/HanziStrokeLink';
import { HighlightedSentence, SentenceHighlightLegend, UsageClauseList } from '@/components/HighlightedSentence';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

type LibrarySubTab = 'kana' | 'kanji' | 'grammar' | 'hsk_grammar' | 'specialized' | 'hanzii_vip' | 'extras';
type ExtraKind = 'opposite' | 'vi' | 'vt' | 'prt';

const HSK_GRAMMAR_LEVELS: HskLevel[] = HSK_LEVELS;
const PAGE_SIZE = 60;

/** Extract the first genuine Chinese keyword from a grammar formula (skipping pure English syntax). */
function extractChineseTerm(kw: string | undefined): string | null {
  if (!kw) return null;
  const hit = kw.match(/[\u4e00-\u9fff]+/);
  return hit ? hit[0] : null;
}

let kanjiCache: KanjiEntry[] | null = null;
let grammarCache: GrammarEntry[] | null = null;
let hskGrammarCache: HskGrammarEntry[] | null = null;
let extrasCache: JpExtrasDataset | null = null;
let specIndexCache: SpecializedIndex | null = null;
const specTopicCache = new Map<string, SpecializedWord[]>();
let hanziiPremIndexCache: HanziiPremiumIndex | null | undefined = undefined;
const hanziiPremTopicCache = new Map<string, HanziiPremiumWord[]>();

async function fetchCached<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Không tải được ${url} (HTTP ${res.status})`);
  return (await res.json()) as T;
}

export interface LibraryViewProps {
  onLookupWord: (word: string) => void;
  onOpenAtlas?: (char: string) => void;
}

export function LibraryView({ onLookupWord, onOpenAtlas }: LibraryViewProps) {
  const [subTab, setSubTab] = useState<LibrarySubTab>('kanji');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [kanaScript, setKanaScript] = useState<'hira' | 'kata'>('hira');

  const [kanjiList, setKanjiList] = useState<KanjiEntry[]>(kanjiCache ?? []);
  const [kanjiLevel, setKanjiLevel] = useState<KanjiJlptLevel | 'all'>('N5');
  const [kanjiQuery, setKanjiQuery] = useState('');
  const [selectedKanji, setSelectedKanji] = useState<KanjiEntry | null>(null);

  const [grammarList, setGrammarList] = useState<GrammarEntry[]>(grammarCache ?? []);
  const [grammarLevel, setGrammarLevel] = useState<JlptGrammarLevel | 'all'>('N5');
  const [grammarQuery, setGrammarQuery] = useState('');

  const [hskGrammarList, setHskGrammarList] = useState<HskGrammarEntry[]>(hskGrammarCache ?? []);
  const [hskGrammarLevel, setHskGrammarLevel] = useState<HskLevel | 'all'>('HSK 1');
  const [hskGrammarQuery, setHskGrammarQuery] = useState('');
  const [expandedHskGrammar, setExpandedHskGrammar] = useState<string | null>(null);

  const [extras, setExtras] = useState<JpExtrasDataset | null>(extrasCache);
  const [extraKind, setExtraKind] = useState<ExtraKind>('opposite');
  const [extraQuery, setExtraQuery] = useState('');

  const [specIndex, setSpecIndex] = useState<SpecializedIndex | null>(specIndexCache);
  const [specFilter, setSpecFilter] = useState('');
  const [openGroupCode, setOpenGroupCode] = useState<string | null>(null);
  const [activeTopic, setActiveTopic] = useState<SpecializedTopicMeta | null>(null);
  const [topicWords, setTopicWords] = useState<SpecializedWord[]>([]);
  const [topicQuery, setTopicQuery] = useState('');

  const [premIndex, setPremIndex] = useState<HanziiPremiumIndex | null>(hanziiPremIndexCache ?? null);
  const [premMissing, setPremMissing] = useState(hanziiPremIndexCache === null);
  const [premFilter, setPremFilter] = useState('');
  const [activePremTopic, setActivePremTopic] = useState<HanziiPremiumTopicMeta | null>(null);
  const [premWords, setPremWords] = useState<HanziiPremiumWord[]>([]);
  const [premQuery, setPremQuery] = useState('');

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    let alive = true;
    setError(null);
    setVisibleCount(PAGE_SIZE);

    async function load() {
      if (subTab === 'kanji' && !kanjiCache) {
        setLoading(true);
        const data = await fetchCached<KanjiEntry[]>('/data/kanji.json');
        kanjiCache = data;
        if (alive) setKanjiList(data);
      } else if ((subTab === 'grammar' && !grammarCache) || (subTab === 'hsk_grammar' && !hskGrammarCache)) {
        setLoading(true);
        const bundle = await loadGrammarBundle();
        grammarCache = bundle.jlptList;
        hskGrammarCache = bundle.hskList;
        if (alive) {
          setGrammarList(bundle.jlptList);
          setHskGrammarList(bundle.hskList);
        }
      } else if (subTab === 'extras' && !extrasCache) {
        setLoading(true);
        const data = await fetchCached<JpExtrasDataset>('/data/jp-extras.json');
        extrasCache = data;
        if (alive) setExtras(data);
      } else if (subTab === 'specialized' && !specIndexCache) {
        setLoading(true);
        const data = await fetchCached<SpecializedIndex>('/data/specialized/index.json');
        specIndexCache = data;
        if (alive) setSpecIndex(data);
      } else if (subTab === 'hanzii_vip' && hanziiPremIndexCache === undefined) {
        setLoading(true);
        const res = await fetch('/data/hanzii-premium/index.json');
        if (res.status === 404) {
          hanziiPremIndexCache = null;
          if (alive) setPremMissing(true);
        } else if (!res.ok) {
          throw new Error(`Không tải được chuyên đề Hanzii (HTTP ${res.status})`);
        } else {
          const data = (await res.json()) as HanziiPremiumIndex;
          hanziiPremIndexCache = data;
          if (alive) {
            setPremIndex(data);
            setPremMissing(false);
          }
        }
      }
    }

    load()
      .catch((err) => {
        if (alive) setError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [subTab]);

  async function openSpecializedTopic(meta: SpecializedTopicMeta) {
    setActiveTopic(meta);
    setTopicQuery('');
    setVisibleCount(PAGE_SIZE);
    setError(null);
    const cached = specTopicCache.get(meta.code);
    if (cached) {
      setTopicWords(cached);
      return;
    }
    setLoading(true);
    try {
      const data = await fetchCached<SpecializedWord[]>(`/data/specialized/${meta.code}.json`);
      specTopicCache.set(meta.code, data);
      setTopicWords(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  async function openPremTopic(meta: HanziiPremiumTopicMeta) {
    setActivePremTopic(meta);
    setPremQuery('');
    setVisibleCount(PAGE_SIZE);
    setError(null);
    const cached = hanziiPremTopicCache.get(meta.slug);
    if (cached) {
      setPremWords(cached);
      return;
    }
    setLoading(true);
    try {
      const data = await fetchCached<HanziiPremiumWord[]>(`/data/hanzii-premium/${meta.slug}.json`);
      hanziiPremTopicCache.set(meta.slug, data);
      setPremWords(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  const indexedPremWords = useMemo(
    () =>
      premWords.map((it) => ({
        it,
        hay: `${it.w} ${it.trad ?? ''} ${stripDiacritics(it.p)} ${stripDiacritics(it.m)} ${it.mJa ?? ''}`.toLowerCase(),
      })),
    [premWords],
  );
  const filteredPremWords = useMemo(() => {
    const q = stripDiacritics(premQuery.trim());
    if (!q) return premWords;
    return indexedPremWords.filter((x) => x.hay.includes(q)).map((x) => x.it);
  }, [premWords, indexedPremWords, premQuery]);

  const indexedKanji = useMemo(
    () =>
      kanjiList.map((k) => ({
        k,
        hay: `${k.k} ${k.kun} ${k.on} ${kanaToRomaji(k.kun + ' ' + k.on)} ${stripDiacritics(k.d)}`.toLowerCase(),
      })),
    [kanjiList],
  );
  const filteredKanji = useMemo(() => {
    const q = stripDiacritics(kanjiQuery.trim());
    return indexedKanji
      .filter(({ k, hay }) => (kanjiLevel === 'all' || k.l === kanjiLevel) && (!q || hay.includes(q)))
      .map((x) => x.k);
  }, [indexedKanji, kanjiLevel, kanjiQuery]);

  const indexedGrammar = useMemo(
    () =>
      grammarList.map((g) => ({
        g,
        hay: `${g.t} ${stripDiacritics(g.t)} ${g.syn} ${stripDiacritics(g.ex)} ${kanaToRomaji(g.t)}`.toLowerCase(),
      })),
    [grammarList],
  );
  const filteredGrammar = useMemo(() => {
    const q = stripDiacritics(grammarQuery.trim());
    return indexedGrammar
      .filter(({ g, hay }) => (grammarLevel === 'all' || g.l === grammarLevel) && (!q || hay.includes(q)))
      .map((x) => x.g);
  }, [indexedGrammar, grammarLevel, grammarQuery]);

  const indexedHskGrammar = useMemo(
    () =>
      hskGrammarList.map((g) => ({
        g,
        hay: `${g.t} ${stripDiacritics(g.t)} ${g.kw ?? ''} ${stripDiacritics(g.use ?? '')} ${stripDiacritics(g.c.join(' '))}`.toLowerCase(),
      })),
    [hskGrammarList],
  );
  const filteredHskGrammar = useMemo(() => {
    const q = stripDiacritics(hskGrammarQuery.trim());
    return indexedHskGrammar
      .filter(({ g, hay }) => (hskGrammarLevel === 'all' || g.l === hskGrammarLevel) && (!q || hay.includes(q)))
      .map((x) => x.g);
  }, [indexedHskGrammar, hskGrammarLevel, hskGrammarQuery]);

  const availableHskGrammarLevels = useMemo(() => {
    const present = new Set(hskGrammarList.map((g) => g.l));
    return HSK_GRAMMAR_LEVELS.filter((l) => present.has(l));
  }, [hskGrammarList]);

  const indexedExtras = useMemo(() => {
    if (!extras) return [];
    return extras[extraKind].map((it) => ({
      it,
      hay: `${it.w} ${it.r} ${kanaToRomaji(it.r)} ${stripDiacritics(it.m)} ${(it.opp ?? []).join(' ')}`.toLowerCase(),
    }));
  }, [extras, extraKind]);
  const filteredExtras = useMemo(() => {
    if (!extras) return [];
    const q = stripDiacritics(extraQuery.trim());
    if (!q) return extras[extraKind];
    return indexedExtras.filter((x) => x.hay.includes(q)).map((x) => x.it);
  }, [extras, extraKind, indexedExtras, extraQuery]);

  const indexedTopicWords = useMemo(
    () =>
      topicWords.map((it) => ({
        it,
        hay: `${it.w} ${it.r} ${kanaToRomaji(it.r)} ${stripDiacritics(it.m)}`.toLowerCase(),
      })),
    [topicWords],
  );
  const filteredTopicWords = useMemo(() => {
    const q = stripDiacritics(topicQuery.trim());
    if (!q) return topicWords;
    return indexedTopicWords.filter((x) => x.hay.includes(q)).map((x) => x.it);
  }, [topicWords, indexedTopicWords, topicQuery]);

  const renderKanaTable = (title: string, rows: KanaRow[], cols: number) => (
    <Card className="p-4">
      <h2 className="mb-3 text-sm font-semibold">{title}</h2>
      <div className="flex flex-col gap-2">
        {rows.map((r, ri) => {
          const rowText = r.cells.filter(Boolean).map((c) => c!.ch).join('、');
          return (
            <div key={`${r.label}-${ri}`} className="flex items-center gap-2">
              <div
                className="grid flex-1 gap-1.5"
                style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
              >
                {r.cells.map((cell, ci) =>
                  cell ? (
                    <button
                      key={ci}
                      type="button"
                      aria-label={`Nghe phát âm ${cell.ch} (${cell.ro})`}
                      onClick={() => speakText(cell.ch, 'ja-JP')}
                      className="flex flex-col items-center rounded-lg border border-border bg-card py-2 transition-colors hover:border-ja-border hover:bg-ja-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="text-xl font-bold text-ja">{cell.ch}</span>
                      <span className="text-[11px] text-muted-foreground">{cell.ro}</span>
                    </button>
                  ) : (
                    <div key={ci} />
                  ),
                )}
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="text-ja hover:bg-ja-soft"
                onClick={() => speakText(rowText, 'ja-JP')}
                aria-label={`Phát hàng ${r.label}`}
              >
                <Volume2 className="size-4" />
              </Button>
            </div>
          );
        })}
      </div>
    </Card>
  );

  return (
    <section className="flex min-w-0 max-w-full flex-col gap-5 overflow-x-clip">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Thư viện</h1>
      </header>

      <Tabs className="min-w-0 max-w-full" value={subTab} onValueChange={(v) => setSubTab(v as LibrarySubTab)}>
        <TabsList className="w-full justify-start">
          <TabsTrigger value="kanji">Hán tự</TabsTrigger>
          <TabsTrigger value="kana">Kana</TabsTrigger>
          <TabsTrigger value="grammar">NP JLPT</TabsTrigger>
          <TabsTrigger value="hsk_grammar">NP HSK</TabsTrigger>
          <TabsTrigger value="specialized">Chuyên ngành</TabsTrigger>
          <TabsTrigger value="hanzii_vip">Hanzii</TabsTrigger>
          <TabsTrigger value="extras">Trái nghĩa</TabsTrigger>
        </TabsList>
      </Tabs>

      {error && (
        <div className="rounded-lg border border-zh-border bg-zh-soft px-3.5 py-2.5 text-xs font-medium text-zh">
          {error}
        </div>
      )}

      {loading && (
        <div className="py-12 text-center text-sm text-muted-foreground">
          Đang tải dữ liệu thư viện...
        </div>
      )}

      {/* 1. KANA */}
      {subTab === 'kana' && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={kanaScript === 'hira' ? 'default' : 'outline'}
              onClick={() => setKanaScript('hira')}
            >
              Hiragana (あ)
            </Button>
            <Button
              type="button"
              size="sm"
              variant={kanaScript === 'kata' ? 'default' : 'outline'}
              onClick={() => setKanaScript('kata')}
            >
              Katakana (ア)
            </Button>
            <span className="ml-auto text-xs text-muted-foreground">Bấm từng chữ để nghe phát âm</span>
          </div>
          {renderKanaTable('Gojuuon (Âm cơ bản)', kanaScript === 'hira' ? HIRAGANA_GOJUUON : KATAKANA_GOJUUON, 5)}
          {renderKanaTable('Dakuon & Handakuon (Âm đục / bán đục)', kanaScript === 'hira' ? HIRAGANA_DAKUON : KATAKANA_DAKUON, 5)}
          {renderKanaTable('Youon (Âm ghép)', kanaScript === 'hira' ? HIRAGANA_YOUON : KATAKANA_YOUON, 3)}
        </div>
      )}

      {/* 2. KANJI JLPT */}
      {subTab === 'kanji' && !loading && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="search"
              aria-label="Tìm Hán tự JLPT"
              value={kanjiQuery}
              onChange={(e) => {
                setKanjiQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Tìm Hán tự, Kun/On, nghĩa..."
              className="min-w-56 flex-1"
            />
            <div className="flex flex-wrap gap-1">
              {(['all', ...KANJI_JLPT_LEVELS] as Array<KanjiJlptLevel | 'all'>).map((lvl) => (
                <Button
                  key={lvl}
                  type="button"
                  size="sm"
                  variant={kanjiLevel === lvl ? 'default' : 'outline'}
                  onClick={() => {
                    setKanjiLevel(lvl);
                    setVisibleCount(PAGE_SIZE);
                  }}
                >
                  {lvl === 'all' ? 'Tất cả' : lvl}
                </Button>
              ))}
            </div>
            <span className="text-xs text-muted-foreground tabular-nums">
              {filteredKanji.length.toLocaleString('vi-VN')} chữ
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {filteredKanji.slice(0, visibleCount).map((k, idx) => (
              <Card key={k.k} className={`flex min-w-0 flex-col gap-2 p-4 ${idx >= 12 ? 'deferred-card' : ''}`}>
                <div className="flex items-start gap-3">
                  <a
                    href={kanjiStrokeOrderUrl(k.k)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-touch-target=""
                    aria-label={`Xem thứ tự nét Kanji "${k.k}" trên jisho.org (mở tab mới)`}
                    title={`Xem thứ tự nét Kanji "${k.k}" trên jisho.org (mở tab mới)`}
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-ja-border bg-ja-soft text-3xl font-bold text-ja transition-colors hover:bg-ja-soft/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {k.k}
                  </a>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-end">
                      <Badge variant="ja" className="tabular-nums text-[11px]">
                        {k.l} · {k.st} nét
                      </Badge>
                    </div>
                    {k.on && <p className="truncate text-xs text-muted-foreground">On: {k.on}</p>}
                    {k.kun && <p className="truncate text-xs text-muted-foreground">Kun: {k.kun}</p>}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedKanji(k)}
                  aria-label={`Xem chi tiết và ví dụ của Kanji ${k.k}`}
                  className="-mx-1.5 min-w-0 rounded-md px-1.5 py-1 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <p className="line-clamp-3 break-words whitespace-pre-line text-xs leading-relaxed text-foreground/90">
                    {k.d}
                  </p>
                </button>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 border-t border-border-subtle pt-2.5 text-xs">
                  <button
                    type="button"
                    data-touch-target=""
                    aria-haspopup="dialog"
                    onClick={() => setSelectedKanji(k)}
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-border-subtle bg-muted/50 px-2.5 py-1 text-xs font-medium text-foreground/85 transition-colors hover:border-ja-border hover:bg-ja-soft hover:text-ja focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <BookOpen className="size-3.5 shrink-0" />
                    <span className="tabular-nums">
                      {k.ex.length > 0 ? `Chi tiết · ${k.ex.length} VD` : 'Chi tiết'}
                    </span>
                  </button>
                  <div className="flex flex-wrap items-center gap-1">
                    {onOpenAtlas && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="min-h-8 whitespace-nowrap px-2 py-1 text-xs text-primary"
                        onClick={() => onOpenAtlas(k.k)}
                      >
                        Bản đồ
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="link"
                      className="min-h-8 whitespace-nowrap px-1.5 py-1 text-xs"
                      onClick={() => onLookupWord(k.k)}
                    >
                      Tra song song
                      <ArrowRight className="size-3 shrink-0" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Dialog open={selectedKanji !== null} onOpenChange={(open) => !open && setSelectedKanji(null)}>
            {selectedKanji && (
              <DialogContent className="w-[min(94vw,38rem)] gap-5 p-6">
                <DialogHeader className="flex-row items-start gap-4 space-y-0">
                  <a
                    href={kanjiStrokeOrderUrl(selectedKanji.k)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-touch-target=""
                    aria-label={`Xem thứ tự nét Kanji "${selectedKanji.k}" trên jisho.org (mở tab mới)`}
                    title="Xem thứ tự nét trên jisho.org"
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-ja-border bg-ja-soft text-4xl font-bold text-ja transition-colors hover:bg-ja-soft/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {selectedKanji.k}
                  </a>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <DialogTitle className="text-xl font-bold text-foreground">
                        Kanji {selectedKanji.k}
                      </DialogTitle>
                      <Badge variant="ja" className="tabular-nums text-[11px]">
                        {selectedKanji.l} · {selectedKanji.st} nét
                      </Badge>
                    </div>
                    <DialogDescription asChild>
                      <div className="space-y-0.5 text-xs text-muted-foreground">
                        {selectedKanji.on && (
                          <p>
                            <span className="font-semibold text-foreground/80">On:</span> {selectedKanji.on}
                          </p>
                        )}
                        {selectedKanji.kun && (
                          <p>
                            <span className="font-semibold text-foreground/80">Kun:</span> {selectedKanji.kun}
                          </p>
                        )}
                      </div>
                    </DialogDescription>
                  </div>
                </DialogHeader>

                <div className="space-y-1.5 border-t border-border-subtle pt-4">
                  <h3 className="text-xs font-semibold text-muted-foreground">Nghĩa & cách dùng</h3>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/95">
                    {selectedKanji.d}
                  </p>
                </div>

                {selectedKanji.ex.length > 0 && (
                  <div className="space-y-2 border-t border-border-subtle pt-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold text-muted-foreground">Từ ghép ví dụ</h3>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {selectedKanji.ex.length} mục
                      </span>
                    </div>
                    <ul className="divide-y divide-border-subtle">
                      {selectedKanji.ex.map((e, ei) => (
                        <li key={ei} className="flex items-center justify-between gap-3 py-2 text-sm">
                          <div className="flex min-w-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => speakText(e.w, 'ja-JP')}
                              aria-label={`Nghe phát âm ${e.w}`}
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-ja transition-colors hover:bg-ja-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Volume2 className="size-3.5" />
                            </button>
                            <div className="min-w-0">
                              <span className="font-semibold text-ja">{e.w}</span>
                              {e.p && <span className="ml-2 text-xs text-muted-foreground">{e.p}</span>}
                            </div>
                          </div>
                          <span className="shrink-0 text-right text-xs text-foreground/90">{e.m}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4">
                  <a
                    href={kanjiStrokeOrderUrl(selectedKanji.k)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:border-ja-border hover:bg-ja-soft hover:text-ja focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Thứ tự nét (Jisho)
                    <ExternalLink className="size-3.5" />
                  </a>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      const target = selectedKanji.k;
                      setSelectedKanji(null);
                      onLookupWord(target);
                    }}
                  >
                    Tra song song
                    <ArrowRight className="size-3.5" />
                  </Button>
                </div>
              </DialogContent>
            )}
          </Dialog>

          {visibleCount < filteredKanji.length && (
            <div className="flex justify-center pt-2">
              <Button type="button" variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
                Xem thêm ({(filteredKanji.length - visibleCount).toLocaleString('vi-VN')} chữ còn lại)
              </Button>
            </div>
          )}
        </div>
      )}

      {/* 3. GRAMMAR JLPT */}
      {subTab === 'grammar' && !loading && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Input
                type="search"
                aria-label="Tìm mẫu ngữ pháp JLPT"
                value={grammarQuery}
                onChange={(e) => {
                  setGrammarQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Tìm mẫu ngữ pháp (〜より, ながら, romaji, nghĩa Việt)..."
                className="min-w-64 flex-1"
              />
              <div className="flex flex-wrap gap-1">
                {(['all', ...JLPT_GRAMMAR_LEVELS] as Array<JlptGrammarLevel | 'all'>).map((lvl) => (
                  <Button
                    key={lvl}
                    type="button"
                    size="sm"
                    variant={grammarLevel === lvl ? 'default' : 'outline'}
                    onClick={() => {
                      setGrammarLevel(lvl);
                      setVisibleCount(PAGE_SIZE);
                    }}
                  >
                    {lvl === 'all' ? 'Tất cả' : lvl}
                  </Button>
                ))}
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">
                {filteredGrammar.length.toLocaleString('vi-VN')} mẫu
              </span>
            </div>
            <SentenceHighlightLegend lang="ja" />
          </div>

          <div className="flex flex-col gap-2.5">
            {filteredGrammar.slice(0, visibleCount).map((g, idx) => (
              <Card key={g.id} className={`p-4 ${idx >= 10 ? 'deferred-card' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-ja">{g.t}</h3>
                  <Badge variant="ja" className="shrink-0">
                    JLPT {g.l}
                  </Badge>
                </div>
                {g.syn && (
                  <p className="mt-2 rounded-md border border-border-subtle bg-muted/60 px-3 py-1.5 font-mono text-xs text-foreground">
                    <HighlightedSentence text={g.syn} lang="ja" />
                  </p>
                )}
                {g.ex && (
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                    <HighlightedSentence text={g.ex} lang="ja" />
                  </p>
                )}
                {g.note && (
                  <div className="mt-2 rounded-md border border-warn-border bg-warn-soft px-3 py-1.5 text-xs text-warn">
                    <UsageClauseList text={g.note} className="text-xs leading-relaxed text-warn" dotClassName="bg-warn/70" />
                  </div>
                )}
                {g.sources[0] &&
                  (g.sources[0].videoUrl ? (
                    <a
                      href={g.sources[0].videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex max-w-full min-w-0 items-center gap-1 text-xs text-ja hover:underline"
                    >
                      <ExternalLink className="size-3 shrink-0" />
                      <span className="min-w-0 truncate">{g.sources[0].videoTitle}</span>
                    </a>
                  ) : (
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
                      {g.sources.map((src, si) => (
                        <span key={`${g.id}-s-${si}`}>
                          {si > 0 ? '· ' : ''}
                          {src.videoTitle}
                        </span>
                      ))}
                    </div>
                  ))}
              </Card>
            ))}
          </div>

          {visibleCount < filteredGrammar.length && (
            <div className="flex justify-center pt-2">
              <Button type="button" variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
                Xem thêm ({(filteredGrammar.length - visibleCount).toLocaleString('vi-VN')} mẫu còn lại)
              </Button>
            </div>
          )}
        </div>
      )}

      {/* 3b. GRAMMAR HSK */}
      {subTab === 'hsk_grammar' && !loading && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="search"
              aria-label="Tìm mẫu ngữ pháp HSK"
              value={hskGrammarQuery}
              onChange={(e) => {
                setHskGrammarQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Tìm ngữ pháp HSK (还是, 又, 了, cách dùng...)"
              className="min-w-56 flex-1"
            />
            <div className="flex flex-wrap gap-1">
              {(['all', ...availableHskGrammarLevels] as Array<HskLevel | 'all'>).map((lvl) => (
                <Button
                  key={lvl}
                  type="button"
                  size="sm"
                  variant={hskGrammarLevel === lvl ? 'default' : 'outline'}
                  onClick={() => {
                    setHskGrammarLevel(lvl);
                    setVisibleCount(PAGE_SIZE);
                  }}
                >
                  {lvl === 'all' ? 'Tất cả' : lvl}
                </Button>
              ))}
            </div>
            <span className="text-xs text-muted-foreground tabular-nums">
              {filteredHskGrammar.length.toLocaleString('vi-VN')} mẫu
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {filteredHskGrammar.slice(0, visibleCount).map((g, idx) => {
              const isOpen = expandedHskGrammar === g.id;
              const previewLines = isOpen ? g.c : previewHskGrammarLines(g.c, 3);
              const hasMore = g.c.length > previewLines.length;
              const zhTerm = extractChineseTerm(g.kw);
              return (
                <Card key={g.id} className={`p-4 ${idx >= 10 ? 'deferred-card' : ''}`}>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="min-w-0 flex-1 text-base font-bold leading-snug text-zh">{g.t}</h3>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Badge variant="zh">{g.l}</Badge>
                      {g.mappingStatus === 'mapped' && (
                        <Badge variant="ok" className="text-[11px]">
                          Map JLPT
                        </Badge>
                      )}
                      {zhTerm && (
                        <>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-7 text-zh hover:bg-zh-soft"
                            onClick={() => speakText(zhTerm, 'zh-CN')}
                            aria-label={`Phát âm ${zhTerm}`}
                          >
                            <Volume2 className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="link"
                            className="h-7 px-2 text-xs"
                            onClick={() => onLookupWord(zhTerm)}
                          >
                            Tra <ArrowRight className="size-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                  {g.kw && (
                    <p className="mt-1.5 rounded-md border border-border-subtle bg-muted/50 px-2.5 py-1 font-mono text-xs text-foreground">
                      {g.kw}
                    </p>
                  )}

                  {g.use && (
                    <div className="mt-1">
                      <UsageClauseList text={g.use} className="text-xs font-medium leading-relaxed text-muted-foreground" dotClassName="bg-zh/55" />
                    </div>
                  )}

                  {previewLines.length > 0 && (
                    <div className="mt-2 flex flex-col gap-1 text-sm text-foreground/90">
                      {previewLines.map((line, li) => (
                        <p
                          key={li}
                          className={
                            isHskStructureLine(line)
                              ? 'rounded-md border border-border-subtle bg-muted/60 px-3 py-1.5 font-mono text-xs text-foreground'
                              : 'leading-relaxed'
                          }
                        >
                          {line}
                        </p>
                      ))}
                    </div>
                  )}

                  {(hasMore || isOpen) && (
                    <button
                      type="button"
                      onClick={() => setExpandedHskGrammar(isOpen ? null : g.id)}
                      className="mt-2 text-xs font-medium text-muted-foreground hover:text-foreground"
                    >
                      {isOpen ? 'Thu gọn' : `Xem đầy đủ (${g.c.length} mục giải thích & ví dụ)`}
                    </button>
                  )}
                  {g.sources[0] && (
                    <div className="mt-2">
                      <a
                        href={g.sources[0].itemUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full min-w-0 items-center gap-1 text-[11px] text-ja hover:underline"
                      >
                        <ExternalLink className="size-3 shrink-0" />
                        <span className="min-w-0 truncate">
                          Coursera: {g.sources[0].courseName} · {g.sources[0].lessonTitle}
                        </span>
                      </a>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>

          {visibleCount < filteredHskGrammar.length && (
            <div className="flex justify-center pt-2">
              <Button type="button" variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
                Xem thêm ({(filteredHskGrammar.length - visibleCount).toLocaleString('vi-VN')} mẫu còn lại)
              </Button>
            </div>
          )}
        </div>
      )}

      {/* 4. SPECIALIZED TOPICS */}
      {subTab === 'specialized' && !loading && specIndex && (
        <div className="flex flex-col gap-4">
          {activeTopic ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setActiveTopic(null);
                    setTopicWords([]);
                  }}
                >
                  <ChevronLeft className="size-3.5" />
                  Danh mục chuyên ngành
                </Button>
                <h2 className="text-base font-semibold">{activeTopic.name}</h2>
                <span className="text-xs text-muted-foreground tabular-nums">
                  ({filteredTopicWords.length.toLocaleString('vi-VN')} từ)
                </span>
                <Input
                  type="search"
                  value={topicQuery}
                  onChange={(e) => {
                    setTopicQuery(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  placeholder="Lọc từ trong chuyên ngành này..."
                  className="ml-auto w-full sm:w-72"
                />
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {filteredTopicWords.slice(0, visibleCount).map((w, idx) => (
                  <Card
                    key={`${w.w}-${idx}`}
                    className={`flex items-start justify-between gap-2 p-3.5 ${idx >= 12 ? 'deferred-card' : ''}`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <HanziStrokeLink text={w.w} lang="ja" className="text-base font-bold text-ja" />
                        <span className="text-xs text-muted-foreground">{w.r}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{w.m}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-7 text-ja hover:bg-ja-soft"
                        onClick={() => speakText(w.w, 'ja-JP')}
                        aria-label={`Phát âm ${w.w}`}
                      >
                        <Volume2 className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="link"
                        className="h-7 px-2 text-xs"
                        onClick={() => onLookupWord(w.w)}
                      >
                        Tra <ArrowRight className="size-3" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>

              {visibleCount < filteredTopicWords.length && (
                <div className="flex justify-center pt-2">
                  <Button type="button" variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
                    Xem thêm ({(filteredTopicWords.length - visibleCount).toLocaleString('vi-VN')} từ còn lại)
                  </Button>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Input
                  type="search"
                  value={specFilter}
                  onChange={(e) => setSpecFilter(e.target.value)}
                  placeholder="Tìm chuyên ngành (IT, Y tế, Kinh tế, Cơ khí...)"
                  className="w-full sm:w-96"
                />
                <span className="text-xs text-muted-foreground tabular-nums">
                  {specIndex.groups.length} nhóm + {specIndex.standalone.length} lĩnh vực ·{' '}
                  {specIndex.totalWords.toLocaleString('vi-VN')} từ
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Nhóm chuyên ngành ({specIndex.groups.length})
                </h2>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {specIndex.groups
                    .filter((g) => {
                      const q = stripDiacritics(specFilter.trim());
                      if (!q) return true;
                      return (
                        stripDiacritics(g.name).includes(q) ||
                        g.items.some((it) => stripDiacritics(it.name).includes(q))
                      );
                    })
                    .map((g) => {
                      const expanded = openGroupCode === g.code || Boolean(specFilter.trim());
                      return (
                        <Card key={g.code} className="p-3.5">
                          <button
                            type="button"
                            onClick={() => setOpenGroupCode(openGroupCode === g.code ? null : g.code)}
                            className="flex w-full items-center justify-between gap-2 text-left"
                          >
                            <span className="flex min-w-0 items-center gap-1.5 text-sm font-semibold">
                              <Folder className="size-4 shrink-0 text-ja" />
                              <span className="truncate">{g.name}</span>
                            </span>
                            <span className="shrink-0 whitespace-nowrap text-xs text-muted-foreground tabular-nums">
                              {g.items.length} mục
                            </span>
                          </button>
                          {expanded && (
                            <ul className="mt-2.5 flex flex-col gap-1 border-t border-border-subtle pt-2">
                              {g.items.map((it) => (
                                <li key={it.code}>
                                  <button
                                    type="button"
                                    onClick={() => void openSpecializedTopic(it)}
                                    className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1 text-left text-xs hover:bg-muted"
                                  >
                                    <span className="truncate">{it.name}</span>
                                    <span className="shrink-0 text-muted-foreground tabular-nums">
                                      {it.count}
                                    </span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </Card>
                      );
                    })}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Lĩnh vực học thuật &amp; nghề nghiệp ({specIndex.standalone.length})
                </h2>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {specIndex.standalone
                    .filter((it) => {
                      const q = stripDiacritics(specFilter.trim());
                      return !q || stripDiacritics(it.name).includes(q) || it.code.toLowerCase().includes(q);
                    })
                    .map((it) => (
                      <button
                        key={it.code}
                        type="button"
                        onClick={() => void openSpecializedTopic(it)}
                        className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3.5 py-2.5 text-left text-xs transition-colors hover:border-ja-border hover:bg-ja-soft/50"
                      >
                        <span className="truncate font-medium">{it.name}</span>
                        <span className="shrink-0 text-muted-foreground tabular-nums">
                          {it.count.toLocaleString('vi-VN')}
                        </span>
                      </button>
                    ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* 4b. HANZII VIP PREMIUM TOPICS */}
      {subTab === 'hanzii_vip' && !loading && (
        <div className="flex flex-col gap-4">
          {premMissing || !premIndex ? (
            <Card className="border-dashed p-6 text-sm">
              <h2 className="font-semibold">Chưa có dữ liệu chuyên đề Hanzii cá nhân</h2>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Mục này chỉ hiển thị khi bạn tự đồng bộ sổ tay Hanzii VIP về máy cá nhân.
              </p>
              <details className="mt-3 text-xs">
                <summary className="cursor-pointer font-medium text-ja hover:underline">
                  Hướng dẫn đồng bộ (dành cho nhà phát triển)
                </summary>
                <p className="mt-2 text-muted-foreground">
                  Lấy header <code>Authorization</code> từ phiên đăng nhập hanzii.net rồi chạy trong PowerShell:
                </p>
                <pre className="mt-2 overflow-x-auto rounded-lg border border-border-subtle bg-muted p-3 text-xs">
{`$env:HANZII_TOKEN = "<header Authorization của bạn>"
pnpm data:fetch
pnpm data:build`}
                </pre>
              </details>
            </Card>
          ) : activePremTopic ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setActivePremTopic(null);
                    setPremWords([]);
                  }}
                >
                  <ChevronLeft className="size-3.5" />
                  Danh mục chuyên đề Hanzii
                </Button>
                <h2 className="text-base font-semibold">{activePremTopic.name}</h2>
                <span className="text-xs text-muted-foreground tabular-nums">
                  ({filteredPremWords.length.toLocaleString('vi-VN')} từ)
                </span>
                <Input
                  type="search"
                  value={premQuery}
                  onChange={(e) => {
                    setPremQuery(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  placeholder="Lọc theo Hán tự, pinyin, nghĩa..."
                  className="ml-auto w-full sm:w-72"
                />
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {filteredPremWords.slice(0, visibleCount).map((w, idx) => (
                  <Card
                    key={`${w.w}-${idx}`}
                    className={`flex items-start justify-between gap-2 p-3.5 ${idx >= 12 ? 'deferred-card' : ''}`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-lg font-bold text-zh">{w.w}</span>
                        {w.trad && w.trad !== w.w && <span className="text-xs text-muted-foreground">({w.trad})</span>}
                        <span className="text-xs text-muted-foreground">{w.p}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-foreground/90">{w.m}</p>
                      {w.mJa && <p className="mt-0.5 text-[11px] text-ja">Nhật: {w.mJa}</p>}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-7 text-zh hover:bg-zh-soft"
                        onClick={() => speakText(w.w, 'zh-CN')}
                        aria-label={`Phát âm ${w.w}`}
                      >
                        <Volume2 className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="link"
                        className="h-7 px-2 text-xs"
                        onClick={() => onLookupWord(w.w)}
                      >
                        Tra <ArrowRight className="size-3" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>

              {visibleCount < filteredPremWords.length && (
                <div className="flex justify-center pt-2">
                  <Button type="button" variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
                    Xem thêm ({(filteredPremWords.length - visibleCount).toLocaleString('vi-VN')} từ còn lại)
                  </Button>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Input
                  type="search"
                  value={premFilter}
                  onChange={(e) => setPremFilter(e.target.value)}
                  placeholder="Tìm chuyên đề Hanzii (Lượng từ, Kinh tế, IT...)"
                  className="w-full sm:w-96"
                />
                <span className="text-xs text-muted-foreground tabular-nums">
                  {premIndex.topics.length} sổ tay · {premIndex.totalWords.toLocaleString('vi-VN')} từ
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {premIndex.topics
                  .filter((t) => {
                    const q = stripDiacritics(premFilter.trim());
                    return !q || stripDiacritics(t.name).includes(q) || t.slug.includes(q);
                  })
                  .map((t, idx) => (
                    <button
                      key={t.slug}
                      type="button"
                      onClick={() => void openPremTopic(t)}
                      className={`flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3.5 py-2.5 text-left text-xs transition-colors hover:border-zh-border hover:bg-zh-soft/45 ${
                        idx >= 30 ? 'deferred-card' : ''
                      }`}
                    >
                      <span className="truncate font-medium">{t.name}</span>
                      <span className="shrink-0 text-muted-foreground tabular-nums">
                        {t.count.toLocaleString('vi-VN')} từ
                      </span>
                    </button>
                  ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* 5. EXTRAS */}
      {subTab === 'extras' && !loading && extras && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {([
              ['opposite', 'Trái nghĩa'],
              ['vi', 'Tự động từ'],
              ['vt', 'Tha động từ'],
              ['prt', 'Giới từ'],
            ] as Array<[ExtraKind, string]>).map(([k, label]) => (
              <Button
                key={k}
                type="button"
                size="sm"
                variant={extraKind === k ? 'default' : 'outline'}
                onClick={() => {
                  setExtraKind(k);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                {label}
              </Button>
            ))}

            <Input
              type="search"
              value={extraQuery}
              onChange={(e) => {
                setExtraQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Tìm từ, kana/romaji, nghĩa..."
              className="ml-auto w-full sm:w-72"
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {filteredExtras.slice(0, visibleCount).map((it, idx) => (
              <Card key={`${it.w}-${idx}`} className={`flex flex-col gap-1.5 p-3.5 ${idx >= 12 ? 'deferred-card' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <HanziStrokeLink text={it.w} lang="ja" className="text-lg font-bold text-ja" />
                    <span className="text-xs text-muted-foreground">{it.r}</span>
                    {it.l && (
                      <Badge variant="ja" className="text-[11px]">
                        {it.l}
                      </Badge>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-7 text-ja hover:bg-ja-soft"
                      onClick={() => speakText(it.w, 'ja-JP')}
                      aria-label={`Phát âm ${it.w}`}
                    >
                      <Volume2 className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="link"
                      className="h-7 px-2 text-xs"
                      onClick={() => onLookupWord(it.w)}
                    >
                      Tra <ArrowRight className="size-3" />
                    </Button>
                  </div>
                </div>
                <p className="line-clamp-2 text-xs text-muted-foreground">{it.m}</p>
                {it.opp && it.opp.length > 0 && (
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="text-[11px] font-medium text-muted-foreground">Trái nghĩa:</span>
                    {it.opp.map((o) => (
                      <button
                        key={o}
                        type="button"
                        onClick={() => speakText(o, 'ja-JP')}
                        className="rounded-md border border-ja-border bg-ja-soft px-2 py-0.5 font-medium text-ja hover:bg-ja-soft/75"
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>

          {visibleCount < filteredExtras.length && (
            <div className="flex justify-center pt-2">
              <Button type="button" variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
                Xem thêm ({(filteredExtras.length - visibleCount).toLocaleString('vi-VN')} mục còn lại)
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
