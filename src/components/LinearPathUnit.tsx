'use client';

import { useState } from 'react';
import {
  BookOpen,
  BookOpenText,
  Check,
  ChevronDown,
  Languages,
  Sparkles,
} from 'lucide-react';
import type { LessonProgressRecord } from '@/lib/db';
import type { PathNode, PathUnit } from '@/lib/linear-path';
import { stripLessonPrefix } from '@/lib/curriculum';

export interface LinearPathUnitProps {
  unit: PathUnit;
  defaultOpen: boolean;
  activeNodeId: string | null;
  progressMap: Map<string, LessonProgressRecord>;
  onOpenNode: (node: PathNode) => void;
}

// Fixed 320px winding river matches HeyChina's centered S-curve cleanly on 390px mobile through desktop
const PATH_WIDTH = 320;
const CENTER_X = 160;
const OFFSET_X = 76;
const TOP_Y = 58;
const ROW_STEP = 132;
const BOTTOM_PAD = 72;

// Alternating Center -> Left -> Center -> Right rhythm
const X_PATTERN = [0, -1, 0, 1] as const;

function nodePoint(idx: number): { x: number; y: number } {
  const dir = X_PATTERN[idx % X_PATTERN.length];
  return {
    x: CENTER_X + dir * OFFSET_X,
    y: TOP_Y + idx * ROW_STEP,
  };
}

/** Smooth HeyChina-style quarter-arc S-turn between consecutive node centers. */
function segmentPathD(idx: number): string {
  const a = nodePoint(idx);
  const b = nodePoint(idx + 1);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const leavingCenter = a.x === CENTER_X;
  if (leavingCenter) {
    // Exit horizontally from center node, bend smoothly downward into side node
    return `M ${a.x} ${a.y} C ${a.x + dx * 0.8} ${a.y}, ${b.x} ${a.y + dy * 0.22}, ${b.x} ${b.y}`;
  }
  // Exit downward from side node, bend smoothly horizontally into center node
  return `M ${a.x} ${a.y} C ${a.x} ${a.y + dy * 0.78}, ${a.x + dx * 0.2} ${b.y}, ${b.x} ${b.y}`;
}

export function LinearPathUnit({
  unit,
  defaultOpen,
  activeNodeId,
  progressMap,
  onOpenNode,
}: LinearPathUnitProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [showOverview, setShowOverview] = useState(false);

  const doneCount = unit.nodes.filter((n) => progressMap.has(n.id)).length;
  const totalCount = unit.nodes.length;
  const allDone = totalCount > 0 && doneCount === totalCount;
  const svgHeight = TOP_Y + Math.max(0, totalCount - 1) * ROW_STEP + BOTTOM_PAD;

  return (
    <section aria-label={`${unit.code} ${unit.title}`} className="space-y-3">
      {/* HeyChina-inspired collapsible Unit Header Banner styled in Hankan flat print tokens */}
      <div
        className={`overflow-hidden rounded-2xl border ${
          allDone
            ? 'border-ok-border bg-ok-soft/50'
            : 'border-border bg-card'
        }`}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 sm:px-5 sm:py-4">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
          >
            <ChevronDown
              className={`size-4 shrink-0 text-muted-foreground transition-transform duration-150 ${
                open ? 'rotate-0' : '-rotate-90'
              }`}
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="font-mono text-xs font-bold tabular-nums text-zh">
                  {unit.code}
                </span>
                <h2 className="truncate text-sm font-bold tracking-tight text-foreground sm:text-base">
                  {unit.title}
                </h2>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-muted-foreground tabular-nums">
                <span className={allDone ? 'font-semibold text-ok' : ''}>
                  {doneCount}/{totalCount} phần
                </span>
                <span>·</span>
                <span className="text-zh font-medium">{unit.hskCount} HSK</span>
                {unit.jlptCount > 0 && (
                  <>
                    <span>·</span>
                    <span className="text-ja font-medium">{unit.jlptCount} JLPT</span>
                  </>
                )}
              </div>
            </div>
          </button>

          <button
            type="button"
            aria-expanded={showOverview}
            aria-label={`Xem tóm tắt cầu nối HSK – JLPT của ${unit.code}`}
            title="Tóm tắt cầu nối HSK ↔ JLPT trong Unit"
            onClick={() => setShowOverview((v) => !v)}
            className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              showOverview
                ? 'border-ja-border bg-ja-soft text-ja'
                : 'border-border bg-background text-ja hover:border-ja-border hover:bg-ja-soft/60'
            }`}
          >
            <BookOpenText className="size-4" />
          </button>
        </div>

        {/* Inline Unit Bridge Overview Drawer */}
        {showOverview && (
          <div className="border-t border-border-subtle bg-muted/35 px-4 py-3.5 text-xs sm:px-5">
            {unit.anchors.length === 0 ? (
              <p className="text-muted-foreground">
                Unit này gồm {unit.hskCount} bài giảng thuần HSK (chưa có bài Minna N5–N4 gắn trực tiếp).
              </p>
            ) : (
              <div className="space-y-2">
                <div className="font-semibold text-foreground">
                  Cầu nối xen kẽ trong {unit.code} ({unit.anchors.length} bài Minna · {unit.jlptCount} video)
                </div>
                <ul className="space-y-1.5">
                  {unit.anchors.map(({ anchor, hskLesson }) => (
                    <li
                      key={anchor.minnaLesson}
                      className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-muted-foreground"
                    >
                      <span className="font-semibold text-zh">
                        {stripLessonPrefix(hskLesson.title)}
                      </span>
                      <span>→</span>
                      <span className="font-semibold text-ja">
                        {anchor.jlptLevel} Minna Bài {anchor.minnaLesson} (Từ vựng → Ngữ pháp)
                      </span>
                      {(anchor.sharedVocab > 0 || anchor.sharedGrammar > 0) && (
                        <span className="tabular-nums text-[11px]">
                          · chung {anchor.sharedVocab} từ
                          {anchor.sharedGrammar > 0 ? `, ${anchor.sharedGrammar} NP` : ''}
                          {anchor.samplePairs.length > 0 ? ` (${anchor.samplePairs.join(', ')})` : ''}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Winding S-Curve Path Canvas */}
      {open && totalCount > 0 && (
        <div
          className="relative mx-auto select-none"
          style={{ width: PATH_WIDTH, height: svgHeight }}
        >
          {/* Dashed cubic Bézier connector tracks */}
          <svg
            width={PATH_WIDTH}
            height={svgHeight}
            viewBox={`0 0 ${PATH_WIDTH} ${svgHeight}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            {unit.nodes.slice(0, -1).map((node, idx) => {
              const nextNode = unit.nodes[idx + 1];
              const segDone = progressMap.has(node.id) && progressMap.has(nextNode.id);
              const segActive =
                progressMap.has(node.id) && nextNode.id === activeNodeId;
              const strokeColor = segDone
                ? 'var(--ok)'
                : segActive
                  ? nextNode.kind === 'hsk'
                    ? 'var(--zh-border)'
                    : 'var(--ja-border)'
                  : 'var(--border)';

              return (
                <path
                  key={`${node.id}->${nextNode.id}`}
                  d={segmentPathD(idx)}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeDasharray="6 7"
                />
              );
            })}
          </svg>

          {/* Positioned Path Nodes */}
          {unit.nodes.map((node, idx) => {
            const pt = nodePoint(idx);
            const isDone = progressMap.has(node.id);
            const isActive = node.id === activeNodeId;
            const isHsk = node.kind === 'hsk';
            const isDiamond = node.kind === 'jlpt_vocab';

            // Active node gets HeyChina-inspired concentric print ring in its language ink
            const outerRingCls = isActive
              ? isHsk
                ? 'border-2 border-zh-border bg-zh-soft'
                : 'border-2 border-ja-border bg-ja-soft'
              : 'border border-transparent bg-transparent';

            const innerToneCls = isDone
              ? 'border-ok bg-ok text-white dark:text-background'
              : isActive
                ? isHsk
                  ? 'border-zh bg-zh text-white dark:text-background'
                  : 'border-ja bg-ja text-white dark:text-background'
                : isHsk
                  ? 'border-border bg-muted text-zh hover:border-zh-border hover:bg-zh-soft'
                  : 'border-border bg-muted text-ja hover:border-ja-border hover:bg-ja-soft';

            const Icon = isDone
              ? Check
              : node.kind === 'hsk'
                ? BookOpen
                : node.kind === 'jlpt_vocab'
                  ? Languages
                  : Sparkles;

            const statusLabel = isDone
              ? 'Đã hoàn thành'
              : isActive
                ? 'Đang học tiếp theo'
                : 'Sắp học';

            const bridgeText = (() => {
              if (node.kind === 'hsk' && node.hskLesson) {
                const v = node.hskLesson.vocabItems.length;
                const g = node.hskLesson.grammarItems.length;
                return `${node.badge} · ${v} từ${g > 0 ? ` · ${g} NP` : ''}`;
              }
              if (node.jlptStep) {
                const { anchor, step, jlptLevel } = node.jlptStep;
                if (step === 'vocab' && (anchor.sharedVocab > 0 || anchor.sharedGrammar > 0)) {
                  return `${jlptLevel} · chung ${anchor.sharedVocab} từ${anchor.sharedGrammar > 0 ? `, ${anchor.sharedGrammar} NP` : ''}`;
                }
                return `${jlptLevel} · Bài ${anchor.minnaLesson}`;
              }
              return node.badge;
            })();

            return (
              <div
                key={node.id}
                data-path-node={node.id}
                data-active-node={isActive ? 'true' : undefined}
                className="absolute flex flex-col items-center"
                style={{
                  left: pt.x,
                  top: pt.y,
                  transform: 'translate(-50%, -36px)',
                  width: 152,
                }}
              >
                {/* Floating "Tiếp theo" cue positioned above node so circle stays dead-center on (pt.x, pt.y) */}
                {isActive && (
                  <span
                    className={`pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${
                      isHsk
                        ? 'border-zh-border bg-zh-soft text-zh'
                        : 'border-ja-border bg-ja-soft text-ja'
                    }`}
                  >
                    Tiếp theo
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => onOpenNode(node)}
                  aria-label={`${node.badge}: ${node.title} (${statusLabel})`}
                  className="path-node-btn group relative flex flex-col items-center focus-visible:outline-none"
                >
                  {/* Node Shape: Diamond for JLPT Vocab, Circle for HSK & JLPT Grammar */}
                  <span
                    className={`relative flex items-center justify-center ${
                      isDiamond ? 'size-[68px] rounded-[18px]' : 'size-[72px] rounded-full'
                    } ${outerRingCls} group-focus-visible:ring-2 group-focus-visible:ring-ring`}
                  >
                    {isDiamond ? (
                      <span
                        className={`flex size-[48px] rotate-45 items-center justify-center rounded-[12px] border-2 ${innerToneCls}`}
                      >
                        <Icon className="size-5 -rotate-45 stroke-[2.2]" />
                      </span>
                    ) : (
                      <span
                        className={`flex ${
                          isHsk ? 'size-[56px]' : 'size-[52px]'
                        } items-center justify-center rounded-full border-2 ${innerToneCls}`}
                      >
                        <Icon className="size-5 stroke-[2.2]" />
                      </span>
                    )}

                    {/* Compact language track corner tag on completed nodes so track stays unmistakable */}
                    {isDone && (
                      <span
                        className={`absolute -right-0.5 -bottom-0.5 rounded-full border px-1.5 py-0.25 text-[9px] font-bold leading-tight ${
                          isHsk
                            ? 'border-zh-border bg-zh-soft text-zh'
                            : 'border-ja-border bg-ja-soft text-ja'
                        }`}
                      >
                        {isHsk ? 'ZH' : node.badge}
                      </span>
                    )}
                  </span>

                  {/* Legible Caption masked cleanly over dashed S-curve */}
                  <span className="mt-1.5 max-w-[148px] rounded-sm bg-background/95 px-1.5 py-0.5 text-center">
                    <span
                      className={`block line-clamp-2 text-xs leading-snug ${
                        isActive
                          ? 'font-bold text-foreground'
                          : isDone
                            ? 'font-semibold text-foreground'
                            : 'font-medium text-muted-foreground group-hover:text-foreground'
                      }`}
                    >
                      {node.shortTitle}
                    </span>
                    <span
                      className={`mt-0.5 block text-[10px] tabular-nums ${
                        isHsk ? 'text-zh/85' : 'text-ja/90'
                      }`}
                    >
                      {bridgeText}
                    </span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
