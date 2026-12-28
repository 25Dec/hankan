'use client';

import { ExternalLink, Languages, MessageSquareText, Volume2 } from 'lucide-react';
import type { CurriculumHanziCard, HskGrammarEntry, SlideDialogue } from '@/types/vocab';
import { formatHanziDiff, isHskStructureLine, previewHskGrammarLines } from '@/lib/curriculum';
import { speakText } from '@/lib/text';
import { HanziStrokeLink } from '@/components/HanziStrokeLink';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export function HanziFocusSection({
  hanzi,
  showReadings = false,
  headingId,
}: {
  hanzi: CurriculumHanziCard[];
  showReadings?: boolean;
  headingId?: string;
}) {
  if (hanzi.length === 0) return null;

  const rich: CurriculumHanziCard[] = [];
  const sparse: CurriculumHanziCard[] = [];
  for (const hz of hanzi) {
    if (hz.meaning || (showReadings && (hz.on || hz.kun))) rich.push(hz);
    else sparse.push(hz);
  }

  return (
    <section className="space-y-3" aria-labelledby={headingId}>
      <div className="flex flex-wrap items-center gap-2">
        <Languages className="size-4 text-zh" />
        <h2 id={headingId} className="text-sm font-bold tracking-tight">
          Hán tự trọng tâm ({hanzi.length})
        </h2>
        <span className="text-xs text-muted-foreground">Bấm chữ Hán để xem thứ tự nét</span>
      </div>

      {rich.length > 0 && (
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {rich.map((hz) => {
            const diff = formatHanziDiff(hz.simp, hz.trad, hz.jp);
            return (
              <Card key={`${hz.simp}-${hz.jp}`} className="flex flex-col justify-between p-3">
                <div className="flex min-w-0 items-baseline gap-2">
                  <HanziStrokeLink text={hz.simp} className="text-3xl font-extrabold leading-none text-zh" />
                  {diff && <span className="truncate text-[11px] text-muted-foreground">{diff}</span>}
                </div>
                <div className="mt-2 space-y-0.5">
                  {hz.meaning && (
                    <p className="line-clamp-2 text-xs leading-snug font-medium text-foreground/90">{hz.meaning}</p>
                  )}
                  {showReadings && (hz.on || hz.kun) && (
                    <p className="truncate text-[11px] text-ja">
                      {[hz.on ? `On: ${hz.on}` : '', hz.kun ? `Kun: ${hz.kun}` : ''].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {sparse.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {sparse.map((hz) => {
            const diff = formatHanziDiff(hz.simp, hz.trad, hz.jp);
            return (
              <div
                key={`${hz.simp}-${hz.jp}`}
                className="inline-flex items-baseline gap-1.5 rounded-lg border border-border bg-card px-3 py-2"
              >
                <HanziStrokeLink text={hz.simp} className="text-xl font-extrabold leading-none text-zh" />
                {diff && <span className="text-[11px] text-muted-foreground">{diff}</span>}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function HskGrammarContent({
  entry,
  showSourceLink = false,
}: {
  entry: HskGrammarEntry;
  showSourceLink?: boolean;
}) {
  const preview = previewHskGrammarLines(entry.c, 4);
  const hskSrc = showSourceLink ? entry.sources[0] : undefined;

  return (
    <div className="min-w-0 space-y-2.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-sm font-bold text-zh">{entry.t}</h3>
        <div className="flex shrink-0 items-center gap-1">
          {entry.timeLabel && (
            <Badge variant="outline" className="font-mono text-[10px]">
              {entry.timeLabel}
            </Badge>
          )}
          <Badge variant="zh">{entry.l}</Badge>
        </div>
      </div>

      {entry.kw && (
        <p className="rounded-md border border-zh-border bg-zh-soft px-3 py-1.5 font-mono text-xs text-foreground">
          {entry.kw}
        </p>
      )}

      {entry.use && <p className="max-w-[72ch] text-[13px] leading-relaxed text-foreground/90">{entry.use}</p>}

      {entry.examples && entry.examples.length > 0 ? (
        <ul className="space-y-2 pt-1">
          {entry.examples.map((ex, i) => (
            <li key={i} className="rounded-lg border border-border-subtle bg-muted/35 px-3 py-2 text-xs">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[13px] font-bold text-foreground">{ex.zh}</span>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-6 shrink-0 text-zh hover:bg-zh-soft"
                  aria-label={`Nghe ví dụ ${ex.zh}`}
                  onClick={() => speakText(ex.zh, 'zh-CN')}
                >
                  <Volume2 className="size-3.5" />
                </Button>
              </div>
              {ex.p && <div className="mt-0.5 text-[11px] text-muted-foreground">{ex.p}</div>}
              {(ex.vi || ex.en) && (
                <div className="mt-0.5 text-xs text-foreground/85">
                  {ex.vi}
                  {ex.en && ex.vi ? (
                    <span className="text-muted-foreground"> ({ex.en})</span>
                  ) : !ex.vi ? (
                    ex.en
                  ) : null}
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        preview.length > 0 && (
          <div className="space-y-1 text-xs text-muted-foreground">
            {preview.map((line, i) => (
              <p
                key={i}
                className={
                  isHskStructureLine(line)
                    ? 'rounded-md border border-zh-border bg-zh-soft px-2.5 py-1 font-mono text-foreground'
                    : 'leading-relaxed'
                }
              >
                {line}
              </p>
            ))}
          </div>
        )
      )}

      {hskSrc && (
        <a
          href={hskSrc.itemUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex max-w-full min-w-0 items-center gap-1 text-[11px] font-medium text-ja hover:underline"
        >
          <ExternalLink className="size-3 shrink-0" />
          <span className="min-w-0 truncate">Coursera: {hskSrc.lessonTitle}</span>
        </a>
      )}
    </div>
  );
}

export function SlideDialoguesSection({
  dialogues,
  headingId,
}: {
  dialogues?: SlideDialogue[];
  headingId?: string;
}) {
  if (!dialogues || dialogues.length === 0) return null;

  return (
    <section className="space-y-3" aria-labelledby={headingId}>
      <div className="flex items-center gap-2">
        <MessageSquareText className="size-4 text-zh" />
        <h2 id={headingId} className="text-sm font-bold tracking-tight">
          Hội thoại ({dialogues.length})
        </h2>
      </div>
      <div className="space-y-2">
        {dialogues.map((dlg, dIdx) => (
          <details
            key={`${dlg.title}-${dIdx}`}
            open={dIdx === 0}
            className="hsk-module rounded-xl border border-border bg-card"
          >
            <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-xs font-bold select-none hover:bg-muted/40">
              <span>{dlg.title}</span>
              <span className="font-normal text-muted-foreground">({dlg.lines.length} câu)</span>
              {dlg.timeLabel && (
                <Badge variant="outline" className="ml-auto font-mono text-[10px]">
                  {dlg.timeLabel}
                </Badge>
              )}
            </summary>
            <div className="divide-y divide-border-subtle border-t border-border-subtle px-4 py-1">
              {dlg.lines.map((line, lIdx) => (
                <div key={lIdx} className="flex items-start gap-3 py-2.5">
                  <Badge variant="zh" className="mt-0.5 shrink-0 font-mono text-[10px]">
                    {line.speaker}
                  </Badge>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-sm font-bold leading-snug text-foreground">{line.zh}</div>
                    {line.p && <div className="text-xs text-muted-foreground">{line.p}</div>}
                    {(line.vi || line.en) && (
                      <div className="text-xs text-foreground/85">
                        {line.vi}
                        {line.en && line.vi ? (
                          <span className="text-muted-foreground"> ({line.en})</span>
                        ) : !line.vi ? (
                          line.en
                        ) : null}
                      </div>
                    )}
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-7 shrink-0 text-zh hover:bg-zh-soft"
                    aria-label={`Nghe câu thoại ${line.zh}`}
                    onClick={() => speakText(line.zh, 'zh-CN')}
                  >
                    <Volume2 className="size-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
