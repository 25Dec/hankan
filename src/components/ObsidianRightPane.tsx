'use client';

import { useEffect, useMemo, useState } from 'react';
import { Archive, Bell, ArrowUpRight, Moon, Sun } from 'lucide-react';
import type { CurriculumStageId, JlptGrammarLevel, VocabMapping } from '@/types/vocab';
import type { SearchIndex } from '@/lib/search';
import type { AppNavTab } from '@/components/ObsidianSidebar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface TocItem {
  id: string;
  label: string;
  depth: number;
}

interface GraphNode {
  id: string;
  label: string;
  sub?: string;
  x: number;
  y: number;
  r: number;
  kind: 'center' | 'hub' | 'cognate' | 'false_friend' | 'semantic';
  lookupWord?: string;
}

interface GraphEdge {
  from: string;
  to: string;
}

// Organic deterministic coordinates (avoids stiff bicycle-wheel symmetry)
const ORGANIC_SLOTS: Array<[number, number]> = [
  [172, 68],
  [92, 54],
  [208, 128],
  [66, 114],
  [148, 152],
  [98, 174],
  [196, 192],
  [54, 168],
  [136, 36],
  [214, 72],
  [44, 74],
  [132, 206],
];

export interface ObsidianRightPaneProps {
  activeTab: AppNavTab;
  activeStage: CurriculumStageId;
  activeJlptLevel: JlptGrammarLevel;
  index: SearchIndex | null;
  mappings: VocabMapping[];
  isDarkRendered: boolean;
  fontScale: 0 | 1 | 2;
  fontScaleLabel: string;
  isAndroidNative: boolean;
  onToggleTheme: () => void;
  onSetFontScale: (next: 0 | 1 | 2) => void;
  onOpenBackup: () => void;
  onOpenWidget: () => void;
  onLookupWord: (word: string) => void;
}

export function ObsidianRightPane({
  activeTab,
  activeStage,
  activeJlptLevel,
  index,
  mappings,
  isDarkRendered,
  fontScale,
  fontScaleLabel,
  isAndroidNative,
  onToggleTheme,
  onSetFontScale,
  onOpenBackup,
  onOpenWidget,
  onLookupWord,
}: ObsidianRightPaneProps) {
  const [tocItems, setTocItems] = useState<TocItem[]>([]);
  const [activeTocId, setActiveTocId] = useState<string>('');
  const [pageTitle, setPageTitle] = useState<string>('Hankan');
  const [graphExpanded, setGraphExpanded] = useState(false);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [isXlViewport, setIsXlViewport] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1280px)');
    const sync = () => setIsXlViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Auto-discover H1 + sections inside #main-content for "Trên trang này" TOC (xl desktop only)
  useEffect(() => {
    if (!isXlViewport) return;
    const main = document.getElementById('main-content');
    if (!main) return;

    let rafId = 0;
    let lastSig: string | null = null;

    const scan = () => {
      rafId = 0;
      const h1 = main.querySelector('h1');
      const nextTitle = h1?.textContent?.trim();
      if (nextTitle) setPageTitle((prev) => (prev === nextTitle ? prev : nextTitle));

      const nodes = main.querySelectorAll<HTMLElement>(
        '[data-toc-label], section[id] > h2, section[id] > div > h2, h2[id]',
      );
      const seen = new Set<string>();
      const found: TocItem[] = [];
      let autoIdx = 0;

      nodes.forEach((el) => {
        const host = el.matches('[data-toc-label]') ? el : el.closest('section[id]') ?? el;
        let id = host.getAttribute('id') ?? '';
        const label = (el.getAttribute('data-toc-label') || el.textContent || '').trim();
        if (!label || label.length > 80) return;
        if (!id) {
          autoIdx += 1;
          id = `toc-sec-${autoIdx}`;
          host.setAttribute('id', id);
        }
        if (seen.has(id)) return;
        seen.add(id);
        found.push({ id, label, depth: el.getAttribute('data-toc-depth') === '2' ? 2 : 1 });
      });

      const capped = found.slice(0, 24);
      const sig = capped.map((x) => `${x.id}|${x.label}|${x.depth}`).join('\n');
      if (sig === lastSig) return;
      lastSig = sig;
      setTocItems(capped);
      if (capped.length > 0) setActiveTocId((prev) => (prev && seen.has(prev) ? prev : capped[0].id));
    };

    const scheduleScan = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(scan);
    };

    scheduleScan();
    const mo = new MutationObserver(scheduleScan);
    mo.observe(main, { childList: true, subtree: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      mo.disconnect();
    };
  }, [isXlViewport, activeTab, activeStage, activeJlptLevel]);

  // Track active TOC heading on scroll
  useEffect(() => {
    if (!isXlViewport || tocItems.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target.id) setActiveTocId(visible.target.id);
      },
      { rootMargin: '-12% 0px -72% 0px', threshold: 0 },
    );
    for (const item of tocItems) {
      const el = document.getElementById(item.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [tocItems]);

  // Build organic Obsidian-like local network graph with cross-links between related nodes
  const graphData = useMemo(() => {
    const centerLabel =
      activeTab === 'n5'
        ? `JLPT ${activeJlptLevel}`
        : activeTab === 'srs'
          ? 'SRS'
          : activeTab === 'library'
            ? 'Thư viện'
            : activeTab === 'atlas'
              ? 'Bản đồ'
              : activeTab === 'lookup'
                ? 'Tra cứu'
                : `HSK ${activeStage}`;

    const centerNode: GraphNode = {
      id: 'center',
      label: centerLabel,
      x: 136,
      y: 108,
      r: 7.5,
      kind: 'center',
    };

    if (!index || mappings.length === 0) {
      return { nodes: [centerNode], edges: [] as GraphEdge[], title: centerLabel };
    }

    const picked: VocabMapping[] = [];
    const targetHsk = `HSK ${activeStage}`;
    for (const m of mappings) {
      if (picked.length >= 12) break;
      const h = index.hskMap.get(m.hskId);
      const j = index.jlptMap.get(m.jlptId);
      if (!h || !j) continue;
      if (activeTab === 'n5') {
        if (j.level !== activeJlptLevel) continue;
      } else if (activeTab === 'curriculum' || activeTab === 'hsk') {
        if (h.level !== targetHsk) continue;
      }
      picked.push(m);
    }

    if (picked.length < 8) {
      for (const m of mappings) {
        if (picked.length >= 10) break;
        if (!picked.includes(m)) picked.push(m);
      }
    }

    const nodes: GraphNode[] = [centerNode];
    const edges: GraphEdge[] = [];
    const byJlptLevel = new Map<string, string[]>();

    picked.forEach((m, i) => {
      const h = index.hskMap.get(m.hskId);
      const j = index.jlptMap.get(m.jlptId);
      if (!h || !j) return;
      const [x, y] = ORGANIC_SLOTS[i % ORGANIC_SLOTS.length];
      const kind: GraphNode['kind'] =
        m.kind === 'false_friend' ? 'false_friend' : m.kind === 'cognate' ? 'cognate' : 'semantic';
      nodes.push({
        id: m.id,
        label: h.w === j.w ? h.w : `${h.w}·${j.w}`,
        sub: `${h.level} · ${j.level}`,
        x,
        y,
        r: kind === 'false_friend' ? 4.8 : kind === 'cognate' ? 4.4 : 3.6,
        kind,
        lookupWord: h.w,
      });
      edges.push({ from: 'center', to: m.id });

      const group = byJlptLevel.get(j.level) ?? [];
      if (group.length > 0) {
        edges.push({ from: group[group.length - 1], to: m.id });
      }
      group.push(m.id);
      byJlptLevel.set(j.level, group);
    });

    return { nodes, edges, title: centerLabel };
  }, [activeTab, activeStage, activeJlptLevel, index, mappings]);

  const nodeById = useMemo(
    () => new Map(graphData.nodes.map((n) => [n.id, n])),
    [graphData.nodes],
  );

  const nodeFill = (kind: GraphNode['kind'], isHot: boolean) => {
    if (kind === 'center') return 'var(--primary)';
    if (isHot) return 'var(--primary)';
    if (kind === 'false_friend') return 'var(--warn)';
    if (kind === 'cognate') return 'var(--ok)';
    return 'var(--muted-foreground)';
  };

  const renderGraphSvg = (large: boolean) => (
    <svg
      viewBox="0 0 256 236"
      className={large ? 'h-[400px] w-full select-none' : 'h-[228px] w-full select-none'}
      role="img"
      aria-label={`Đồ thị liên kết từ vựng HSK và JLPT quanh ${graphData.title}`}
    >
      {/* Mesh edges */}
      {graphData.edges.map((edge, idx) => {
        const a = nodeById.get(edge.from);
        const b = nodeById.get(edge.to);
        if (!a || !b) return null;
        const isHot = hoveredNodeId === edge.from || hoveredNodeId === edge.to;
        return (
          <line
            key={`e-${idx}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={isHot ? 'var(--primary)' : 'var(--border)'}
            strokeWidth={isHot ? 1.25 : 0.75}
            strokeOpacity={hoveredNodeId && !isHot ? 0.28 : 0.8}
          />
        );
      })}

      {/* Nodes */}
      {graphData.nodes.map((n) => {
        const isCenter = n.kind === 'center';
        const isHot = hoveredNodeId === n.id;
        const compactLabel =
          !large && !isCenter && n.label.length > 6 ? `${n.label.slice(0, 6)}…` : n.label;
        return (
          <g
            key={n.id}
            className={n.lookupWord ? 'cursor-pointer' : undefined}
            onMouseEnter={() => setHoveredNodeId(n.id)}
            onMouseLeave={() => setHoveredNodeId(null)}
            onClick={() => {
              if (n.lookupWord) {
                setGraphExpanded(false);
                onLookupWord(n.lookupWord);
              }
            }}
          >
            <circle
              cx={n.x}
              cy={n.y}
              r={isHot && !isCenter ? n.r + 1.4 : n.r}
              fill={nodeFill(n.kind, isHot)}
              fillOpacity={hoveredNodeId && !isHot && !isCenter ? 0.35 : 0.92}
            />
            <text
              x={n.x}
              y={n.y + (isCenter ? 17 : 12.5)}
              textAnchor="middle"
              fontSize={isCenter ? 9.5 : large ? 8.5 : 8}
              fontWeight={isCenter || isHot ? 600 : 400}
              fill={isCenter || isHot ? 'var(--foreground)' : 'var(--muted-foreground)'}
              fillOpacity={hoveredNodeId && !isHot && !isCenter ? 0.4 : 0.92}
            >
              {compactLabel}
            </text>
            {large && n.sub && (
              <text
                x={n.x}
                y={n.y + 21}
                textAnchor="middle"
                fontSize={6.5}
                fill="var(--muted-foreground)"
              >
                {n.sub}
              </text>
            )}
            <title>{n.lookupWord ? `Tra cứu ${n.label}` : n.label}</title>
          </g>
        );
      })}
    </svg>
  );

  return (
    <aside
      aria-label="Công cụ và mục lục trang"
      className="sticky top-0 hidden h-screen w-[280px] shrink-0 flex-col overflow-y-auto bg-background px-5 pt-7 pb-5 xl:flex"
    >
      {/* 1. Top Utility Row — Obsidian Help style (minimal inline controls + pill theme switch) */}
      <div className="mb-4 flex items-center justify-end gap-2 text-xs text-muted-foreground">
        <div className="mr-auto flex items-center gap-0.5">
          <button
            type="button"
            disabled={fontScale === 0}
            onClick={() => onSetFontScale(Math.max(0, fontScale - 1) as 0 | 1 | 2)}
            aria-label="Giảm cỡ chữ"
            className="rounded px-1.5 py-1 text-[11px] font-medium hover:bg-muted hover:text-foreground disabled:opacity-35"
          >
            A-
          </button>
          <span className="px-0.5 text-[11px] tabular-nums text-muted-foreground/80">
            {fontScaleLabel}
          </span>
          <button
            type="button"
            disabled={fontScale === 2}
            onClick={() => onSetFontScale(Math.min(2, fontScale + 1) as 0 | 1 | 2)}
            aria-label="Tăng cỡ chữ"
            className="rounded px-1.5 py-1 text-[11px] font-medium hover:bg-muted hover:text-foreground disabled:opacity-35"
          >
            A+
          </button>
        </div>

        {isAndroidNative && (
          <button
            type="button"
            onClick={onOpenWidget}
            aria-label="Widget và Màn hình khóa"
            title="Widget & Màn hình khóa"
            className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Bell className="size-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={onOpenBackup}
          aria-label="Sao lưu dữ liệu"
          title="Sao lưu & Khôi phục"
          className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Archive className="size-3.5" />
        </button>

        {/* Obsidian-style pill light/dark toggle switch */}
        <button
          type="button"
          role="switch"
          aria-checked={isDarkRendered}
          onClick={onToggleTheme}
          aria-label={isDarkRendered ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
          title={isDarkRendered ? 'Giao diện sáng' : 'Giao diện tối'}
          className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-border bg-muted/60 px-0.5 transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span
            className={`inline-flex size-4.5 items-center justify-center rounded-full bg-background text-foreground shadow-xs transition-transform duration-150 ${
              isDarkRendered ? 'translate-x-5' : 'translate-x-0'
            }`}
          >
            {isDarkRendered ? <Moon className="size-3" /> : <Sun className="size-3" />}
          </span>
        </button>
      </div>

      {/* 2. Interactive Graph Card — only on learning & atlas tabs (hidden on SRS/Library/Lookup) */}
      {(activeTab === 'curriculum' || activeTab === 'hsk' || activeTab === 'n5' || activeTab === 'atlas') && (
        <div className="relative overflow-hidden rounded-xl border border-border bg-background">
          <div className="absolute top-2 right-2 z-10">
            <button
              type="button"
              onClick={() => setGraphExpanded(true)}
              aria-label="Mở rộng đồ thị liên kết"
              title="Mở rộng đồ thị"
              className="inline-flex size-6 items-center justify-center rounded text-muted-foreground/80 hover:bg-muted hover:text-foreground"
            >
              <ArrowUpRight className="size-3.5" />
            </button>
          </div>
          {renderGraphSvg(false)}
        </div>
      )}

      {/* 3. "Trên trang này" Outline TOC — Obsidian .outline-view-outer */}
      {tocItems.length > 0 && (
        <div className="mt-6 min-h-0 flex-1 space-y-2">
          <h2 className="text-[13.5px] font-semibold text-foreground">Trên trang này</h2>
          <div className="space-y-1.5">
            <p className="truncate text-[13px] text-muted-foreground">{pageTitle}</p>
            <nav aria-label="Mục lục trên trang" className="ml-1 border-l border-border-subtle pl-3">
              <ul className="space-y-1">
                {tocItems.map((item) => {
                  const isActive = activeTocId === item.id;
                  return (
                    <li key={item.id} className={item.depth === 2 ? 'pl-2.5' : undefined}>
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          const target = document.getElementById(item.id);
                          if (target) {
                            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            setActiveTocId(item.id);
                          }
                        }}
                        className={`block truncate py-0.5 text-[13px] leading-snug transition-colors ${
                          isActive
                            ? 'font-medium text-primary'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {item.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </div>
      )}

      {/* Expanded Graph Dialog */}
      <Dialog open={graphExpanded} onOpenChange={setGraphExpanded}>
        <DialogContent className="w-[min(94vw,42rem)] gap-3 p-5">
          <DialogHeader>
            <DialogTitle>Đồ thị liên kết HSK ↔ JLPT · {graphData.title}</DialogTitle>
            <DialogDescription>
              Bấm vào bất kỳ nút từ vựng nào để mở thẳng trong Tra cứu song ngữ.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-xl border border-border bg-background p-2">{renderGraphSvg(true)}</div>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
