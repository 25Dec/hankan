'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ExternalLink, Folder, Volume2 } from 'lucide-react';
import type {
  GrammarEntry,
  HanziiPremiumIndex,
  HanziiPremiumTopicMeta,
  HanziiPremiumWord,
  HskGrammarEntry,
  HskLevel,
  JlptLevel,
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
import { HSK_LEVELS, JLPT_LEVELS, KANJI_JLPT_LEVELS } from '@/lib/search';
import { kanaToRomaji, speakText, stripDiacritics } from '@/lib/text';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

type LibrarySubTab = 'kana' | 'kanji' | 'grammar' | 'hsk_grammar' | 'specialized' | 'hanzii_vip' | 'extras';
type ExtraKind = 'opposite' | 'vi' | 'vt' | 'prt';

const HSK_GRAMMAR_LEVELS: HskLevel[] = HSK_LEVELS;
const PAGE_SIZE = 60;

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
}

export function LibraryView({ onLookupWord }: LibraryViewProps) {
  const [subTab, setSubTab] = useState<LibrarySubTab>('kanji');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [kanaScript, setKanaScript] = useState<'hira' | 'kata'>('hira');

  const [kanjiList, setKanjiList] = useState<KanjiEntry[]>(kanjiCache ?? []);
  const [kanjiLevel, setKanjiLevel] = useState<KanjiJlptLevel | 'all'>('N5');
  const [kanjiQuery, setKanjiQuery] = useState('');
  const [expandedKanji, setExpandedKanji] = useState<string | null>(null);

  const [grammarList, setGrammarList] = useState<GrammarEntry[]>(grammarCache ?? []);
  const [grammarLevel, setGrammarLevel] = useState<JlptLevel | 'all'>('N5');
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
        hay: `${it.w} ${it.trad ?? ''} ${stripDiacritics(it.p)} ${stripDiacritics(it.hv)} ${stripDiacritics(it.m)} ${it.mJa ?? ''}`.toLowerCase(),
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
        hay: `${k.k} ${stripDiacritics(k.hv)} ${k.kun} ${k.on} ${kanaToRomaji(k.kun + ' ' + k.on)} ${stripDiacritics(k.d)}`.toLowerCase(),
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
      hay: `${it.w} ${it.r} ${kanaToRomaji(it.r)} ${stripDiacritics(it.hv ?? '')} ${stripDiacritics(it.m)} ${(it.opp ?? []).join(' ')}`.toLowerCase(),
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
                      onClick={() => speakText(cell.ch, 'ja-JP')}
                      className="flex flex-col items-center rounded-xl border border-border py-2 hover:bg-accent"
                    >
                      <span className="text-xl font-semibold">{cell.ch}</span>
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
    <section className="flex flex-col gap-4">
      <Tabs value={subTab} onValueChange={(v) => setSubTab(v as LibrarySubTab)}>
        <TabsList className="w-full justify-start">
          <TabsTrigger value="kana">Bảng chữ cái</TabsTrigger>
          <TabsTrigger value="kanji">Hán tự JLPT</TabsTrigger>
          <TabsTrigger value="grammar">Ngữ pháp JLPT</TabsTrigger>
          <TabsTrigger value="hsk_grammar">Ngữ pháp HSK</TabsTrigger>
          <TabsTrigger value="specialized">Chuyên ngành Nhật</TabsTrigger>
          <TabsTrigger value="hanzii_vip">Chuyên đề Hanzii</TabsTrigger>
          <TabsTrigger value="extras">Trái nghĩa · Động từ · Giới từ</TabsTrigger>
        </TabsList>
      </Tabs>

      {error && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
          {error}
        </div>
      )}

      {loading && <div className="py-12 text-center text-sm text-muted-foreground">Đang tải dữ liệu thư viện...</div>}

      {/* 1. KANA */}
      {subTab === 'kana' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant={kanaScript === 'hira' ? 'default' : 'outline'}
              onClick={() => setKanaScript('hira')}
            >
              Hiragana (あ)
            </Button>
            <Button
              type="button"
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
              value={kanjiQuery}
              onChange={(e) => {
                setKanjiQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Tìm Hán tự, Hán Việt (NHẬT), Kun/On, nghĩa..."
              className="flex-1 min-w-56"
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
            <span className="text-xs text-muted-foreground">{filteredKanji.length.toLocaleString('vi-VN')} chữ</span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredKanji.slice(0, visibleCount).map((k, idx) => {
              const isOpen = expandedKanji === k.k;
              return (
                <Card key={k.k} className={`flex flex-col gap-2 p-4 ${idx >= 12 ? 'deferred-card' : ''}`}>
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => setExpandedKanji(isOpen ? null : k.k)}
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-muted text-3xl font-bold hover:bg-accent"
                    >
                      {k.k}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-semibold text-sm">{k.hv}</span>
                        <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                          {k.l} · {k.st} nét
                        </Badge>
                      </div>
                      {k.on && <p className="truncate text-xs text-muted-foreground">On: {k.on}</p>}
                      {k.kun && <p className="truncate text-xs text-muted-foreground">Kun: {k.kun}</p>}
                    </div>
                  </div>

                  <p className={`whitespace-pre-line text-xs text-foreground/85 ${isOpen ? '' : 'line-clamp-3'}`}>
                    {k.d}
                  </p>

                  {isOpen && k.ex.length > 0 && (
                    <div className="mt-1 flex flex-col gap-1 border-t border-border pt-2">
                      <span className="text-[11px] font-semibold text-muted-foreground">Từ ghép ví dụ</span>
                      {k.ex.map((e, ei) => (
                        <div key={ei} className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="font-medium">
                            {e.w} <span className="text-muted-foreground">{e.p}</span>
                          </span>
                          <span className="truncate text-muted-foreground">{e.m}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between pt-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setExpandedKanji(isOpen ? null : k.k)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      {isOpen ? 'Thu gọn' : 'Xem chi tiết & ví dụ'}
                    </button>
                    <Button
                      type="button"
                      size="sm"
                      variant="link"
                      className="h-auto p-0 text-xs text-indigo-600 dark:text-indigo-400"
                      onClick={() => onLookupWord(k.k)}
                    >
                      Tra song song
                      <ArrowRight className="size-3" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>

          {visibleCount < filteredKanji.length && (
            <div className="flex justify-center pt-2">
              <Button type="button" variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
                Xem thêm ({filteredKanji.length - visibleCount} chữ còn lại)
              </Button>
            </div>
          )}
        </div>
      )}

      {/* 3. GRAMMAR JLPT */}
      {subTab === 'grammar' && !loading && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="search"
              value={grammarQuery}
              onChange={(e) => {
                setGrammarQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Tìm mẫu ngữ pháp (〜より, ながら, romaji, nghĩa Việt)..."
              className="flex-1 min-w-56"
            />
            <div className="flex flex-wrap gap-1">
              {(['all', ...JLPT_LEVELS] as Array<JlptLevel | 'all'>).map((lvl) => (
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
            <span className="text-xs text-muted-foreground">{filteredGrammar.length.toLocaleString('vi-VN')} mẫu</span>
          </div>

          <div className="flex flex-col gap-2.5">
            {filteredGrammar.slice(0, visibleCount).map((g, idx) => (
              <Card key={g.id} className={`p-4 ${idx >= 10 ? 'deferred-card' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-semibold">{g.t}</h3>
                  <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                    JLPT {g.l}
                  </Badge>
                </div>
                {g.syn && (
                  <p className="mt-1.5 rounded-lg bg-muted px-3 py-1.5 font-mono text-xs">{g.syn}</p>
                )}
                {g.ex && <p className="mt-2 whitespace-pre-line text-sm text-foreground/90">{g.ex}</p>}
                {g.note && <p className="mt-1.5 text-xs text-amber-700 dark:text-amber-300">Lưu ý: {g.note}</p>}
                {g.sources[0] && (
                  <a
                    href={g.sources[0].videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    <ExternalLink className="size-3" />
                    {g.sources[0].videoTitle}
                  </a>
                )}
              </Card>
            ))}
          </div>

          {visibleCount < filteredGrammar.length && (
            <div className="flex justify-center pt-2">
              <Button type="button" variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
                Xem thêm ({filteredGrammar.length - visibleCount} mẫu còn lại)
              </Button>
            </div>
          )}
        </div>
      )}

      {/* 3b. GRAMMAR HSK */}
      {subTab === 'hsk_grammar' && !loading && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Input
                type="search"
                value={hskGrammarQuery}
                onChange={(e) => {
                  setHskGrammarQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Tìm ngữ pháp HSK (还是, 又, 了, cách dùng...)"
                className="w-full sm:w-80"
              />
              <span className="ml-auto text-xs text-muted-foreground">
                {filteredHskGrammar.length.toLocaleString('vi-VN')} mẫu
              </span>
            </div>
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
          </div>

          <div className="flex flex-col gap-2.5">
            {filteredHskGrammar.slice(0, visibleCount).map((g, idx) => {
              const isOpen = expandedHskGrammar === g.id;
              const previewLines = isOpen ? g.c : previewHskGrammarLines(g.c, 3);
              const hasMore = g.c.length > previewLines.length;
              return (
                <Card key={g.id} className={`p-4 ${idx >= 10 ? 'deferred-card' : ''}`}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3 className="text-base font-semibold">{g.t}</h3>
                      {g.kw && (
                        <Badge variant="outline" className="font-normal">
                          {g.kw}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="secondary" className="bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300">
                        {g.l}
                      </Badge>
                      <Badge variant={g.mappingStatus === 'mapped' ? 'default' : 'outline'} className="text-[10px]">
                        {g.mappingStatus === 'mapped' ? 'Đã map JLPT' : 'Chưa map JLPT'}
                      </Badge>
                      {g.kw && (
                        <>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-7"
                            onClick={() => speakText(g.kw!, 'zh-CN')}
                            aria-label={`Phát âm ${g.kw}`}
                          >
                            <Volume2 className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-xs text-indigo-600 dark:text-indigo-400"
                            onClick={() => onLookupWord(g.kw!.split(/[,，、/\s]/)[0])}
                          >
                            Tra →
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {g.use && <p className="mt-1 text-xs font-medium text-muted-foreground">Dùng để: {g.use}</p>}

                  {previewLines.length > 0 && (
                    <div className="mt-2 flex flex-col gap-1 text-sm text-foreground/90">
                      {previewLines.map((line, li) => (
                        <p key={li} className={isHskStructureLine(line) ? 'rounded-lg bg-muted px-3 py-1.5 font-mono text-xs' : ''}>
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
                        className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
                      >
                        <ExternalLink className="size-3" />
                        Coursera: {g.sources[0].courseName} · {g.sources[0].lessonTitle}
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
                Xem thêm ({filteredHskGrammar.length - visibleCount} mẫu còn lại)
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
                <span className="text-xs text-muted-foreground">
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

              <div className="grid gap-2 sm:grid-cols-2">
                {filteredTopicWords.slice(0, visibleCount).map((w, idx) => (
                  <Card
                    key={`${w.w}-${idx}`}
                    className={`flex items-start justify-between gap-2 p-3.5 ${idx >= 12 ? 'deferred-card' : ''}`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-base font-semibold">{w.w}</span>
                        <span className="text-xs text-muted-foreground">{w.r}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{w.m}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-7"
                        onClick={() => speakText(w.w, 'ja-JP')}
                        aria-label={`Phát âm ${w.w}`}
                      >
                        <Volume2 className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="text-indigo-600 dark:text-indigo-400"
                        onClick={() => onLookupWord(w.w)}
                      >
                        Tra →
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>

              {visibleCount < filteredTopicWords.length && (
                <div className="flex justify-center pt-2">
                  <Button type="button" variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
                    Xem thêm ({filteredTopicWords.length - visibleCount} từ còn lại)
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
                  placeholder="Tìm tên chuyên ngành (IT, Y tế, Kinh tế, Cơ khí, Xe cộ...)"
                  className="w-full sm:w-96"
                />
                <span className="text-xs text-muted-foreground">
                  {specIndex.groups.length} nhóm + {specIndex.standalone.length} lĩnh vực ·{' '}
                  {specIndex.totalWords.toLocaleString('vi-VN')} từ
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Nhóm chuyên ngành ({specIndex.groups.length})
                </h2>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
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
                            className="flex w-full items-center justify-between text-left"
                          >
                            <span className="flex items-center gap-1.5 font-semibold text-sm">
                              <Folder className="size-4 text-sky-500" />
                              {g.name}
                            </span>
                            <span className="text-xs text-muted-foreground">{g.items.length} mục</span>
                          </button>
                          {expanded && (
                            <ul className="mt-2.5 flex flex-col gap-1 border-t border-border pt-2">
                              {g.items.map((it) => (
                                <li key={it.code}>
                                  <button
                                    type="button"
                                    onClick={() => void openSpecializedTopic(it)}
                                    className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1 text-left text-xs hover:bg-accent"
                                  >
                                    <span className="truncate">{it.name}</span>
                                    <span className="shrink-0 text-muted-foreground">{it.count}</span>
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
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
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
                        className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 text-left text-xs hover:bg-accent"
                      >
                        <span className="truncate font-medium">{it.name}</span>
                        <span className="shrink-0 text-muted-foreground">{it.count.toLocaleString('vi-VN')}</span>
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
              <h2 className="font-semibold">Chưa đồng bộ sổ tay Hanzii VIP cục bộ</h2>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Đăng nhập tài khoản VIP trên hanzii.net, mở DevTools → Network → bấm vào một sổ tay Cao cấp để lấy header{' '}
                <code>Authorization</code>, rồi chạy cục bộ trong terminal PowerShell:
              </p>
              <pre className="mt-3 overflow-x-auto rounded-xl bg-muted p-3 text-xs">
{`$env:HANZII_TOKEN = "<header Authorization của bạn>"
pnpm data:fetch
pnpm data:build`}
              </pre>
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
                <span className="text-xs text-muted-foreground">
                  ({filteredPremWords.length.toLocaleString('vi-VN')} từ)
                </span>
                <Input
                  type="search"
                  value={premQuery}
                  onChange={(e) => {
                    setPremQuery(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  placeholder="Lọc theo Hán tự, pinyin, Hán Việt, nghĩa..."
                  className="ml-auto w-full sm:w-72"
                />
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {filteredPremWords.slice(0, visibleCount).map((w, idx) => (
                  <Card
                    key={`${w.w}-${idx}`}
                    className={`flex items-start justify-between gap-2 p-3.5 ${idx >= 12 ? 'deferred-card' : ''}`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-lg font-semibold">{w.w}</span>
                        {w.trad && <span className="text-xs text-muted-foreground">({w.trad})</span>}
                        <span className="text-xs text-muted-foreground">{w.p}</span>
                        {w.hv && <span className="text-[11px] uppercase text-muted-foreground">[{w.hv}]</span>}
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{w.m}</p>
                      {w.mJa && <p className="mt-0.5 text-[11px] text-muted-foreground">Nhật: {w.mJa}</p>}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-7"
                        onClick={() => speakText(w.w, 'zh-CN')}
                        aria-label={`Phát âm ${w.w}`}
                      >
                        <Volume2 className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="text-indigo-600 dark:text-indigo-400"
                        onClick={() => onLookupWord(w.w)}
                      >
                        Tra →
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>

              {visibleCount < filteredPremWords.length && (
                <div className="flex justify-center pt-2">
                  <Button type="button" variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
                    Xem thêm ({filteredPremWords.length - visibleCount} từ còn lại)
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
                <span className="text-xs text-muted-foreground">
                  {premIndex.topics.length} sổ tay · {premIndex.totalWords.toLocaleString('vi-VN')} từ
                </span>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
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
                      className={`flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 text-left text-xs hover:bg-accent ${
                        idx >= 30 ? 'deferred-card' : ''
                      }`}
                    >
                      <span className="truncate font-medium">{t.name}</span>
                      <span className="shrink-0 text-muted-foreground">{t.count.toLocaleString('vi-VN')} từ</span>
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
              ['opposite', `Cặp từ trái nghĩa (${extras.opposite.length.toLocaleString('vi-VN')})`],
              ['vi', `Tự động từ (${extras.vi.length.toLocaleString('vi-VN')})`],
              ['vt', `Tha động từ (${extras.vt.length.toLocaleString('vi-VN')})`],
              ['prt', `Giới từ (${extras.prt.length})`],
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
              placeholder="Tìm từ, kana/romaji, Hán Việt, nghĩa..."
              className="ml-auto w-full sm:w-72"
            />
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {filteredExtras.slice(0, visibleCount).map((it, idx) => (
              <Card key={`${it.w}-${idx}`} className={`flex flex-col gap-1.5 p-3.5 ${idx >= 12 ? 'deferred-card' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-lg font-semibold">{it.w}</span>
                    <span className="text-xs text-muted-foreground">{it.r}</span>
                    {it.hv && <span className="text-[11px] uppercase text-muted-foreground">[{it.hv}]</span>}
                    {it.l && (
                      <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                        {it.l}
                      </Badge>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-7"
                      onClick={() => speakText(it.w, 'ja-JP')}
                      aria-label={`Phát âm ${it.w}`}
                    >
                      <Volume2 className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-indigo-600 dark:text-indigo-400"
                      onClick={() => onLookupWord(it.w)}
                    >
                      Tra →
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
                        className="rounded-md bg-rose-50 px-2 py-0.5 font-medium text-rose-700 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300"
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
                Xem thêm ({filteredExtras.length - visibleCount} mục còn lại)
              </Button>
            </div>
          )}
        </div>
      )}

      <p className="pt-2 text-center text-[11px] text-muted-foreground">
        Nguồn trục chính: Coursera HSK 1–6 (từ vựng &amp; ngữ pháp) đối chiếu chọn lọc với YouTube JLPT N5–N4 và dữ liệu thứ tự nét.
      </p>
    </section>
  );
}
