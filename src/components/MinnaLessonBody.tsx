'use client';

import { AlertTriangle, Check, Plus, Volume2 } from 'lucide-react';
import type {
  GrammarMapping,
  MinnaJlptLevel,
  N5CourseGrammarItem,
  N5CourseVocabItem,
  VocabMapping,
} from '@/types/vocab';
import type { SearchIndex } from '@/lib/search';
import { speakText } from '@/lib/text';
import { HanziStrokeLink } from '@/components/HanziStrokeLink';
import { HighlightedSentence, UsageClauseList } from '@/components/HighlightedSentence';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

export function MinnaVocabSheet({
  minnaLesson,
  vocab,
  mappingsByJlpt,
  index,
  srsIds,
  onToggleSrs,
}: {
  minnaLesson: number;
  vocab: N5CourseVocabItem[];
  mappingsByJlpt: Map<string, VocabMapping[]>;
  index: SearchIndex;
  srsIds: Set<string>;
  onToggleSrs: (m: VocabMapping) => void;
}) {
  return (
    <div className="divide-y divide-border-subtle overflow-hidden rounded-xl border border-border bg-card">
      {vocab.map((v, idx) => {
        const linked = mappingsByJlpt.get(v.jlptId) ?? [];
        const falseFriendPair = linked.find((m) => m.kind === 'false_friend');
        return (
          <div key={`${minnaLesson}-${idx}-${v.w}`} className="p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                  #{v.n ?? idx + 1}
                </span>
                <HanziStrokeLink
                  text={v.w}
                  lang="ja"
                  className="text-2xl font-bold leading-tight text-ja"
                />
                {v.r && v.r !== v.w && (
                  <span className="text-sm text-muted-foreground">{v.r}</span>
                )}
                <button
                  type="button"
                  onClick={() => speakText(v.r || v.w, 'ja-JP')}
                  aria-label={`Phát âm ${v.w}`}
                  className="inline-flex size-8 [@media(pointer:coarse)]:size-10 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-ja"
                >
                  <Volume2 className="size-4" />
                </button>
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
                        className={`inline-flex min-h-8 [@media(pointer:coarse)]:min-h-10 items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${
                          inSrs
                            ? 'border-ok-border bg-ok-soft text-ok'
                            : 'border-zh-border bg-zh-soft/60 text-zh hover:bg-zh-soft'
                        }`}
                      >
                        <span>
                          {hsk.level}: {hsk.w}
                        </span>
                        {inSrs ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <p className="mt-1 text-sm font-medium text-foreground">{v.m}</p>
            {v.ex && (
              <div className="mt-2 rounded-md border border-border-subtle bg-muted/50 px-3 py-2">
                <div className="text-[15px] font-medium leading-relaxed text-foreground">
                  <HighlightedSentence text={v.ex} lang="ja" />
                </div>
                {v.exVi && <div className="mt-0.5 text-xs text-muted-foreground">{v.exVi}</div>}
              </div>
            )}
            {v.note && <p className="mt-1.5 text-xs text-muted-foreground">Lưu ý: {v.note}</p>}
            {falseFriendPair && (
              <div className="mt-2 flex items-start gap-1.5 rounded-md border border-warn-border bg-warn-soft px-2.5 py-1.5 text-xs text-warn">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                <span>
                  Bẫy chữ với tiếng Trung
                  {falseFriendPair.note ? `: ${falseFriendPair.note}` : '.'}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function MinnaGrammarCards({
  minnaLesson,
  grammar,
  jlptLevel,
  hskGrammarByJlptId,
}: {
  minnaLesson: number;
  grammar: N5CourseGrammarItem[];
  jlptLevel?: MinnaJlptLevel;
  hskGrammarByJlptId?: Map<string, Array<{ gm: GrammarMapping; hskTitle: string; hskLevel: string }>>;
}) {
  return (
    <div className="grid gap-3">
      {grammar.map((g, idx) => {
        const jgId = jlptLevel ? `jg:${jlptLevel.toLowerCase()}-${minnaLesson}-${g.n ?? idx + 1}` : '';
        const linkedHsk = jgId && hskGrammarByJlptId ? hskGrammarByJlptId.get(jgId) ?? [] : [];
        return (
          <Card key={`${minnaLesson}-g-${idx}-${g.t}`} className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-bold text-ja">{g.t}</h3>
              <Badge variant="outline" className="shrink-0 tabular-nums">
                #{g.n ?? idx + 1}
              </Badge>
            </div>
            <div className="mt-2 rounded-md border border-border-subtle bg-muted/60 px-3 py-2 font-mono text-xs font-medium text-foreground">
              <HighlightedSentence text={g.syn} lang="ja" />
            </div>
            {g.ex && (
              <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-foreground">
                <HighlightedSentence text={g.ex} lang="ja" />
              </p>
            )}
            {g.note && (
              <div className="mt-2.5 flex items-start gap-2 rounded-md border border-warn-border bg-warn-soft px-3 py-2 text-xs text-warn">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                <UsageClauseList
                  text={g.note}
                  className="text-xs leading-relaxed text-warn"
                  dotClassName="bg-warn/70"
                />
              </div>
            )}
            {linkedHsk.length > 0 && (
              <div className="mt-3 space-y-1.5 border-t border-border-subtle pt-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zh">
                  Đối chiếu ngữ pháp HSK tương ứng
                </div>
                {linkedHsk.slice(0, 3).map(({ gm, hskTitle, hskLevel }) => (
                  <div
                    key={gm.id}
                    className="rounded-md border border-zh-border bg-zh-soft/60 px-3 py-2 text-xs"
                  >
                    <div className="font-semibold text-zh">
                      {hskLevel} · {hskTitle}
                    </div>
                    {gm.note && <p className="mt-0.5 text-foreground/85">{gm.note}</p>}
                  </div>
                ))}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
