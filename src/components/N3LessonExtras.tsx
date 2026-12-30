'use client';

import { Volume2 } from 'lucide-react';
import type { N3VocabCourseLesson } from '@/types/vocab';
import { speakText } from '@/lib/text';
import { HighlightedSentence, SentenceHighlightLegend } from '@/components/HighlightedSentence';

export interface N3LessonExtrasProps {
  lesson: N3VocabCourseLesson;
  startSectionNumber?: number;
}

export function N3LessonExtras({ lesson, startSectionNumber = 2 }: N3LessonExtrasProps) {
  const dialogue = lesson.dialogue ?? [];
  const grammarNum = dialogue.length > 0 ? startSectionNumber + 1 : startSectionNumber;

  return (
    <>
      {dialogue.length > 0 && (
        <section id="n3-udemy-dialogue" className="scroll-mt-20 space-y-3 border-t border-border pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-foreground">
              {startSectionNumber}. Hội thoại bài học ({dialogue.length} lượt)
            </h2>
            <SentenceHighlightLegend lang="ja" />
          </div>

          <div className="divide-y divide-border-subtle overflow-hidden rounded-xl border border-border bg-card">
            {dialogue.map((line, idx) => (
              <div key={`${lesson.lesson}-dlg-${idx}`} className="flex items-start gap-3 p-4">
                <span className="mt-0.5 shrink-0 rounded-md border border-ja-border bg-ja-soft px-2 py-0.5 text-xs font-bold text-ja">
                  {line.speaker}
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-[15px] leading-relaxed text-foreground">
                    <HighlightedSentence text={line.ja} lang="ja" />
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">{line.vi}</p>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(line.ja, 'ja-JP')}
                  aria-label={`Nghe lời thoại ${line.speaker}`}
                  className="inline-flex size-8 [@media(pointer:coarse)]:size-10 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-ja"
                >
                  <Volume2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {lesson.grammar.length > 0 && (
        <section id="n3-udemy-grammar" className="scroll-mt-20 space-y-3 border-t border-border pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-foreground">
              {grammarNum}. Ngữ pháp &amp; Câu ví dụ ({lesson.grammar.length})
            </h2>
            {dialogue.length === 0 && <SentenceHighlightLegend lang="ja" />}
          </div>

          <div className="divide-y divide-border-subtle overflow-hidden rounded-xl border border-border bg-card">
            {lesson.grammar.map((g) => (
              <div key={`${lesson.lesson}-g-${g.n}`} className="space-y-3 p-4">
                <div>
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="text-xs font-semibold text-muted-foreground tabular-nums">#{g.n}</span>
                    <span className="text-base font-bold text-ja">{g.t}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-foreground">{g.m}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{g.mEn}</p>
                </div>

                {g.examples && g.examples.length > 0 && (
                  <div className="space-y-2 border-l-2 border-ja-border/70 pl-3">
                    {g.examples.map((ex, ei) => (
                      <div key={`${lesson.lesson}-g-${g.n}-ex-${ei}`} className="flex items-start gap-2">
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <p className="text-[15px] leading-relaxed text-foreground">
                            <HighlightedSentence text={ex.ja} lang="ja" />
                          </p>
                          <p className="text-xs font-medium text-foreground/80">{ex.vi}</p>
                          <p className="text-[11px] text-muted-foreground">{ex.en}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakText(ex.ja, 'ja-JP')}
                          aria-label={`Nghe câu ví dụ ${ei + 1}`}
                          className="inline-flex size-8 [@media(pointer:coarse)]:size-10 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-ja"
                        >
                          <Volume2 className="size-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
