'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import {
  tokenizeChineseSentence,
  tokenizeJapaneseSentence,
  type SentenceToken,
  type SentenceTokenKind,
} from '@/lib/sentence-highlight';
import { alignChineseWithPinyin } from '@/lib/pinyin-align';
import { splitUsageClauses } from '@/lib/curriculum';

const STORAGE_KEY = 'hankan_sentence_highlight';
const SYNC_EVENT = 'hankan:sentence-highlight';

const TOKEN_CLS: Record<SentenceTokenKind, string> = {
  ja_kanji: 'font-bold text-[var(--hl-red)]',
  ja_hiragana: 'font-bold text-[var(--hl-green)]',
  ja_katakana: 'font-bold text-[var(--hl-blue)]',
  zh_keyword: 'font-bold text-[var(--hl-red)]',
  zh_particle: 'font-bold text-[var(--hl-green)]',
  plain: '',
};

let cachedEnabled = true;
let hydrated = false;

function readSnapshot(): boolean {
  if (typeof window === 'undefined') return true;
  if (!hydrated) {
    hydrated = true;
    try {
      cachedEnabled = window.localStorage.getItem(STORAGE_KEY) !== '0';
    } catch {
      cachedEnabled = true;
    }
  }
  return cachedEnabled;
}

function subscribe(onStoreChange: () => void): () => void {
  window.addEventListener(SYNC_EVENT, onStoreChange);
  return () => window.removeEventListener(SYNC_EVENT, onStoreChange);
}

export function useSentenceHighlight(): [boolean, () => void] {
  const enabled = useSyncExternalStore(subscribe, readSnapshot, () => true);

  const toggle = useCallback(() => {
    cachedEnabled = !readSnapshot();
    try {
      window.localStorage.setItem(STORAGE_KEY, cachedEnabled ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new Event(SYNC_EVENT));
  }, []);

  return [enabled, toggle];
}

export function HighlightedSentence({
  text,
  lang,
  keywords,
  className,
}: {
  text: string;
  lang: 'ja' | 'zh';
  keywords?: string[];
  className?: string;
}) {
  const [enabled] = useSentenceHighlight();
  const kwKey = keywords?.join('|') ?? '';

  const tokens = useMemo(() => {
    if (!enabled) return null;
    return lang === 'ja' ? tokenizeJapaneseSentence(text) : tokenizeChineseSentence(text, keywords);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, text, lang, kwKey]);

  if (!enabled || !tokens) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {tokens.map((tok, i) =>
        tok.kind === 'plain' ? (
          <span key={i}>{tok.text}</span>
        ) : (
          <span key={i} className={TOKEN_CLS[tok.kind]}>
            {tok.text}
          </span>
        ),
      )}
    </span>
  );
}

function sliceTokens(tokens: SentenceToken[], start: number, end: number): SentenceToken[] {
  const out: SentenceToken[] = [];
  let pos = 0;
  for (const tok of tokens) {
    const tStart = pos;
    const tEnd = pos + tok.text.length;
    pos = tEnd;
    if (tEnd <= start) continue;
    if (tStart >= end) break;
    const s = Math.max(0, start - tStart);
    const e = Math.min(tok.text.length, end - tStart);
    if (e > s) out.push({ text: tok.text.slice(s, e), kind: tok.kind });
  }
  return out;
}

export function AlignedChineseSentence({
  zh,
  p,
  keywords,
  zhClassName = 'text-sm font-bold leading-snug text-foreground',
  pClassName = 'text-xs text-muted-foreground',
}: {
  zh: string;
  p?: string;
  keywords?: string[];
  zhClassName?: string;
  pClassName?: string;
}) {
  const [enabled] = useSentenceHighlight();
  const kwKey = keywords?.join('|') ?? '';

  const aligned = useMemo(() => alignChineseWithPinyin(zh, p), [zh, p]);
  const tokens = useMemo(() => {
    if (!enabled) return null;
    return tokenizeChineseSentence(zh, keywords);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, zh, kwKey]);

  if (!aligned) {
    return (
      <div className="space-y-0.5">
        <div className={zhClassName}>
          <HighlightedSentence text={zh} lang="zh" keywords={keywords} />
        </div>
        {p && <div className={pClassName}>{p}</div>}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-end gap-x-2.5 gap-y-1.5" aria-label={zh}>
      {aligned.map((chunk, idx) => {
        const subTokens = tokens ? sliceTokens(tokens, chunk.start, chunk.end) : null;
        return (
          <span key={idx} className="inline-flex flex-col items-start">
            <span className={zhClassName}>
              {subTokens
                ? subTokens.map((tok, ti) =>
                    tok.kind === 'plain' ? (
                      <span key={ti}>{tok.text}</span>
                    ) : (
                      <span key={ti} className={TOKEN_CLS[tok.kind]}>
                        {tok.text}
                      </span>
                    ),
                  )
                : chunk.zh}
            </span>
            <span aria-hidden="true" className={`${pClassName} leading-tight`}>
              {chunk.p}
            </span>
          </span>
        );
      })}
    </div>
  );
}

export function UsageClauseList({
  text,
  className = 'text-[13px] leading-relaxed text-foreground/90',
  dotClassName = 'bg-zh/60',
}: {
  text: string;
  className?: string;
  dotClassName?: string;
}) {
  const clauses = useMemo(() => splitUsageClauses(text), [text]);
  if (clauses.length === 0) return null;
  if (clauses.length === 1) {
    return <p className={`text-pretty ${className}`}>{clauses[0]}</p>;
  }
  return (
    <ul className={`space-y-1 ${className}`}>
      {clauses.map((clause, i) => (
        <li key={i} className="flex items-start gap-2 text-pretty">
          <span
            className={`mt-[0.55em] size-1.5 shrink-0 rounded-full ${dotClassName}`}
            aria-hidden="true"
          />
          <span>{clause}</span>
        </li>
      ))}
    </ul>
  );
}

export function SentenceHighlightLegend({
  lang,
  className = '',
}: {
  lang: 'ja' | 'zh';
  className?: string;
}) {
  const [enabled, toggle] = useSentenceHighlight();

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-md border border-border-subtle bg-muted/40 px-2.5 py-1 text-[11px] text-muted-foreground ${className}`}
    >
      {lang === 'ja' ? (
        <>
          <span className="inline-flex items-center gap-1 font-bold text-[var(--hl-red)]">
            <span className="size-1.5 rounded-full bg-[var(--hl-red)]" aria-hidden="true" />
            Kanji
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-[var(--hl-green)]">
            <span className="size-1.5 rounded-full bg-[var(--hl-green)]" aria-hidden="true" />
            Hiragana
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-[var(--hl-blue)]">
            <span className="size-1.5 rounded-full bg-[var(--hl-blue)]" aria-hidden="true" />
            Katakana
          </span>
        </>
      ) : (
        <>
          <span className="inline-flex items-center gap-1 font-bold text-[var(--hl-red)]">
            <span className="size-1.5 rounded-full bg-[var(--hl-red)]" aria-hidden="true" />
            Từ khóa
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-[var(--hl-green)]">
            <span className="size-1.5 rounded-full bg-[var(--hl-green)]" aria-hidden="true" />
            Trợ từ
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-foreground/85">
            <span className="size-1.5 rounded-full bg-foreground/65" aria-hidden="true" />
            Nội dung
          </span>
        </>
      )}
      <span className="text-border" aria-hidden="true">
        |
      </span>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={enabled}
        className="inline-flex min-h-6 [@media(pointer:coarse)]:min-h-9 items-center gap-1 rounded px-1 font-medium text-foreground/85 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {enabled ? <Eye className="size-3" /> : <EyeOff className="size-3" />}
        <span>{enabled ? 'Đang tô màu' : 'Bật tô màu'}</span>
      </button>
    </div>
  );
}
