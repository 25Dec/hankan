'use client';

import { useEffect, useState } from 'react';
import { Archive, Bell, Moon, Sun } from 'lucide-react';
import type { CurriculumStageId, JlptGrammarLevel } from '@/types/vocab';
import type { AppNavTab } from '@/components/ObsidianSidebar';

interface TocItem {
  id: string;
  label: string;
  depth: number;
}

export interface ObsidianRightPaneProps {
  activeTab: AppNavTab;
  activeStage: CurriculumStageId;
  activeJlptLevel: JlptGrammarLevel;
  isDarkRendered: boolean;
  fontScale: 0 | 1 | 2;
  fontScaleLabel: string;
  isAndroidNative: boolean;
  onToggleTheme: () => void;
  onSetFontScale: (next: 0 | 1 | 2) => void;
  onOpenBackup: () => void;
  onOpenWidget: () => void;
}

export function ObsidianRightPane({
  activeTab,
  activeStage,
  activeJlptLevel,
  isDarkRendered,
  fontScale,
  fontScaleLabel,
  isAndroidNative,
  onToggleTheme,
  onSetFontScale,
  onOpenBackup,
  onOpenWidget,
}: ObsidianRightPaneProps) {
  const [tocItems, setTocItems] = useState<TocItem[]>([]);
  const [activeTocId, setActiveTocId] = useState<string>('');
  const [pageTitle, setPageTitle] = useState<string>('Hankan');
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
  }, [isXlViewport, tocItems]);

  return (
    <aside
      aria-label="Công cụ và mục lục trang"
      className="sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col overflow-y-auto bg-background px-5 pt-7 pb-5 xl:flex"
    >
      {/* Top Utility Row — Obsidian Help style */}
      <div className="mb-5 flex items-center justify-end gap-2 text-xs text-muted-foreground">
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

      {/* "Trên trang này" Outline TOC */}
      {tocItems.length > 0 && (
        <div className="min-h-0 flex-1 space-y-2">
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
    </aside>
  );
}
