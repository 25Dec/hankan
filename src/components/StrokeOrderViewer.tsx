'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import type { StrokeOrderDataset } from '@/types/vocab';
import { extractHanziChars } from '@/lib/stroke-order';
import { Button } from '@/components/ui/button';

export interface StrokeOrderViewerProps {
  word: string;
  strokeData: StrokeOrderDataset | null;
  compact?: boolean;
}

function parseMedianStart(median: string): { x: number; y: number } | null {
  const match = median.match(/^\s*M\s*(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)/i);
  if (!match) return null;
  return { x: Number(match[1]), y: Number(match[2]) };
}

export function StrokeOrderViewer({ word, strokeData, compact = false }: StrokeOrderViewerProps) {
  const chars = useMemo(() => extractHanziChars(word), [word]);
  const [selectedChar, setSelectedChar] = useState<string>(() => chars[0] ?? '');
  const [step, setStep] = useState(1);
  const [playing, setPlaying] = useState(false);
  const markerId = useId();

  useEffect(() => {
    setSelectedChar(chars[0] ?? '');
    setStep(1);
    setPlaying(false);
  }, [word, chars]);

  const activeChar = chars.includes(selectedChar) ? selectedChar : (chars[0] ?? '');
  const charData = activeChar && strokeData ? strokeData.chars[activeChar] : undefined;
  const totalStrokes = charData?.s.length ?? 0;

  const missingInfo = useMemo(() => {
    if (!activeChar || !strokeData) return undefined;
    return strokeData.missingChars.find((m) => m.char === activeChar);
  }, [activeChar, strokeData]);

  useEffect(() => {
    if (!playing || totalStrokes <= 0) return;
    const timer = window.setInterval(() => {
      setStep((prev) => (prev < totalStrokes ? prev + 1 : prev));
    }, 650);
    return () => window.clearInterval(timer);
  }, [playing, totalStrokes]);

  useEffect(() => {
    if (playing && totalStrokes > 0 && step >= totalStrokes) {
      setPlaying(false);
    }
  }, [playing, step, totalStrokes]);

  if (chars.length === 0) return null;

  const clampedStep = totalStrokes > 0 ? Math.min(Math.max(step, 0), totalStrokes) : 0;
  const activeStroke = clampedStep > 0 && charData ? charData.s[clampedStep - 1] : undefined;
  const startPoint = activeStroke ? parseMedianStart(activeStroke.m) : null;

  const handleSelectChar = (ch: string) => {
    setSelectedChar(ch);
    setStep(1);
    setPlaying(false);
  };

  const handleTogglePlay = () => {
    if (totalStrokes <= 0) return;
    if (playing) {
      setPlaying(false);
      return;
    }
    if (clampedStep >= totalStrokes) {
      setStep(1);
    }
    setPlaying(true);
  };

  return (
    <div
      className={`rounded-xl border border-border bg-muted/30 ${
        compact ? 'p-2.5' : 'p-3'
      }`}
      data-stroke-viewer={activeChar}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label={`Chọn chữ Hán trong ${word}`}>
          {chars.map((ch) => {
            const active = ch === activeChar;
            return (
              <button
                key={ch}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectChar(ch)}
                className={`inline-flex min-w-8 items-center justify-center rounded-lg border px-2 py-1 text-sm font-bold transition-colors ${
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-foreground hover:bg-accent'
                }`}
              >
                {ch}
              </button>
            );
          })}
        </div>

        {totalStrokes > 0 && (
          <span className="text-xs font-medium text-muted-foreground tabular-nums">
            {clampedStep} / {totalStrokes} nét
          </span>
        )}
      </div>

      {!strokeData ? (
        <div className="mt-2.5 py-6 text-center text-xs text-muted-foreground">
          Đang tải dữ liệu thứ tự nét...
        </div>
      ) : !charData || totalStrokes === 0 ? (
        <div className="mt-2.5 rounded-lg border border-dashed border-border bg-background/60 p-3 text-xs text-muted-foreground">
          Chưa có dữ liệu thứ tự nét cho chữ <strong className="text-foreground">{activeChar}</strong>
          {missingInfo ? ` (${missingInfo.reason})` : ''}.
        </div>
      ) : (
        <div className={`mt-2.5 flex ${compact ? 'items-center gap-3' : 'flex-col gap-3 sm:flex-row sm:items-center'}`}>
          <div
            className={`relative shrink-0 overflow-hidden rounded-xl border border-border bg-background ${
              compact ? 'size-24' : 'size-32'
            }`}
          >
            <svg
              viewBox={charData.vb ?? strokeData?.defaultVb ?? '0 0 1024 1024'}
              role="img"
              aria-label={`Thứ tự nét chữ ${activeChar}: ${clampedStep} trên ${totalStrokes} nét`}
              className="size-full text-foreground"
            >
              <title>{`Thứ tự nét chữ ${activeChar} (${clampedStep}/${totalStrokes})`}</title>
              <defs>
                <marker
                  id={markerId}
                  viewBox="0 0 10 10"
                  refX="7"
                  refY="5"
                  markerWidth="4.5"
                  markerHeight="4.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" className="fill-amber-600 dark:fill-amber-300" />
                </marker>
              </defs>

              {/* Tianzige guide grid */}
              <g className="stroke-border" strokeWidth="4" strokeDasharray="18 18" opacity="0.75">
                <line x1="512" y1="0" x2="512" y2="1024" />
                <line x1="0" y1="512" x2="1024" y2="512" />
                <line x1="0" y1="0" x2="1024" y2="1024" opacity="0.45" />
                <line x1="1024" y1="0" x2="0" y2="1024" opacity="0.45" />
              </g>

              <g transform={charData.tf ?? strokeData?.defaultTf ?? ''}>
                {/* Ghost outlines for all strokes */}
                {charData.s.map((st, i) => (
                  <path key={`ghost-${i}`} d={st.o} className="fill-muted-foreground/20" />
                ))}

                {/* Completed strokes */}
                {charData.s.slice(0, Math.max(0, clampedStep - 1)).map((st, i) => (
                  <path key={`done-${i}`} d={st.o} className="fill-foreground/85" />
                ))}

                {/* Active stroke + direction median */}
                {activeStroke && (
                  <>
                    <path d={activeStroke.o} className="fill-sky-600 dark:fill-sky-400" />
                    <path
                      d={activeStroke.m}
                      fill="none"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="36 22"
                      markerEnd={`url(#${markerId})`}
                      className="stroke-amber-600 dark:stroke-amber-300"
                    />
                    {startPoint && (
                      <circle
                        cx={startPoint.x}
                        cy={startPoint.y}
                        r="26"
                        className="fill-amber-600 dark:fill-amber-300"
                      />
                    )}
                  </>
                )}
              </g>
            </svg>
          </div>

          <div className="flex flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant={playing ? 'secondary' : 'default'}
                onClick={handleTogglePlay}
                className="h-8 px-2.5 text-xs"
              >
                {playing ? (
                  <>
                    <Pause className="size-3.5" />
                    Tạm dừng
                  </>
                ) : (
                  <>
                    <Play className="size-3.5" />
                    Phát
                  </>
                )}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={clampedStep <= 0}
                onClick={() => {
                  setPlaying(false);
                  setStep((s) => Math.max(0, s - 1));
                }}
                aria-label="Nét trước"
                className="h-8 px-2 text-xs"
              >
                <ChevronLeft className="size-3.5" />
                Trước
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={clampedStep >= totalStrokes}
                onClick={() => {
                  setPlaying(false);
                  setStep((s) => Math.min(totalStrokes, s + 1));
                }}
                aria-label="Nét tiếp"
                className="h-8 px-2 text-xs"
              >
                Tiếp
                <ChevronRight className="size-3.5" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setPlaying(false);
                  setStep(1);
                }}
                aria-label="Đặt lại thứ tự nét"
                className="h-8 px-2 text-xs"
              >
                <RotateCcw className="size-3.5" />
                Đặt lại
              </Button>
            </div>

            <p className="text-[11px] leading-snug text-muted-foreground">
              Nét xanh là nét hiện tại; chấm &amp; mũi tên vàng chỉ hướng viết.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
