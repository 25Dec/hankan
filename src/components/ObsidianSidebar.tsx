'use client';

import { Archive, Bell, Moon, Sun } from 'lucide-react';

export type AppNavTab = 'curriculum' | 'hsk' | 'n5' | 'lookup' | 'atlas' | 'library' | 'srs';

const STUDY_ITEMS: Array<{ id: AppNavTab; label: string }> = [
  { id: 'curriculum', label: 'Lộ trình' },
  { id: 'hsk', label: 'Học phần HSK' },
  { id: 'n5', label: 'Học phần JLPT' },
];

const TOOL_ITEMS: Array<{ id: AppNavTab; label: string }> = [
  { id: 'lookup', label: 'Tra cứu' },
  { id: 'atlas', label: 'Bản đồ Hán tự' },
  { id: 'library', label: 'Thư viện' },
  { id: 'srs', label: 'Ôn tập SRS' },
];

export interface ObsidianSidebarProps {
  activeTab: AppNavTab;
  dueBadge?: string;
  onSelectTab: (tab: AppNavTab) => void;
  showUtilityFooter?: boolean;
  isDarkRendered: boolean;
  fontScale: 0 | 1 | 2;
  fontScaleLabel: string;
  isAndroidNative: boolean;
  onToggleTheme: () => void;
  onSetFontScale: (next: 0 | 1 | 2) => void;
  onOpenBackup: () => void;
  onOpenWidget: () => void;
}

export function ObsidianSidebar({
  activeTab,
  dueBadge,
  onSelectTab,
  showUtilityFooter = false,
  isDarkRendered,
  fontScale,
  fontScaleLabel,
  isAndroidNative,
  onToggleTheme,
  onSetFontScale,
  onOpenBackup,
  onOpenWidget,
}: ObsidianSidebarProps) {
  const itemCls = (active: boolean) =>
    `flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-[13.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
      active
        ? 'bg-rail-elevated font-semibold text-primary'
        : 'font-normal text-foreground/75 hover:bg-muted/80 hover:text-foreground'
    }`;

  return (
    <div className="flex h-full flex-col bg-rail text-rail-fg">
      {/* Minimalist Obsidian wordmark (hidden in Mobile Drawer to avoid duplicating sticky header) */}
      {!showUtilityFooter && (
        <div className="px-5 pt-7 pb-6">
          <button
            type="button"
            onClick={() => onSelectTab('curriculum')}
            className="flex items-center gap-2 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="inline-flex size-6 items-center justify-center rounded-md bg-primary text-xs font-extrabold text-primary-foreground">
              漢
            </span>
            <span className="text-[17px] font-bold tracking-tight text-foreground">
              Hankan
            </span>
          </button>
        </div>
      )}

      {/* Clean 7-item minimalist flat nav (2 breathable groups, zero icons/trees) */}
      <nav
        aria-label="Điều hướng chính"
        className={`flex-1 overflow-y-auto px-3 pb-6 ${showUtilityFooter ? 'pt-4' : ''}`}
      >
        <div className="space-y-0.5">
          {STUDY_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={activeTab === item.id ? 'page' : undefined}
              onClick={() => onSelectTab(item.id)}
              className={itemCls(activeTab === item.id)}
            >
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 space-y-0.5 border-t border-border-subtle pt-4">
          {TOOL_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={activeTab === item.id ? 'page' : undefined}
              onClick={() => onSelectTab(item.id)}
              className={itemCls(activeTab === item.id)}
            >
              <span>{item.label}</span>
              {item.id === 'srs' && dueBadge && (
                <span className="rounded-full bg-zh px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-white">
                  {dueBadge}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* Utility Footer (shown in Mobile Drawer & lg screens where Right Pane is hidden) */}
      <div
        className={`space-y-2 border-t border-border-subtle px-4 py-3 ${
          showUtilityFooter ? 'block' : 'block xl:hidden'
        }`}
      >
        <div className="flex h-8 items-center rounded-md border border-border bg-background text-xs font-semibold text-muted-foreground">
          <button
            type="button"
            disabled={fontScale === 0}
            onClick={() => onSetFontScale(Math.max(0, fontScale - 1) as 0 | 1 | 2)}
            aria-label="Giảm cỡ chữ"
            className="flex h-full flex-1 items-center justify-center hover:bg-muted hover:text-foreground disabled:opacity-35"
          >
            A-
          </button>
          <span className="border-x border-border px-2.5 text-[11px] tabular-nums">
            {fontScaleLabel}
          </span>
          <button
            type="button"
            disabled={fontScale === 2}
            onClick={() => onSetFontScale(Math.min(2, fontScale + 1) as 0 | 1 | 2)}
            aria-label="Tăng cỡ chữ"
            className="flex h-full flex-1 items-center justify-center hover:bg-muted hover:text-foreground disabled:opacity-35"
          >
            A+
          </button>
        </div>

        {isAndroidNative && (
          <button
            type="button"
            onClick={onOpenWidget}
            className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Bell className="size-3.5" />
            Widget &amp; Màn hình khóa
          </button>
        )}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenBackup}
            className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Archive className="size-3.5" />
            Sao lưu
          </button>
          {!showUtilityFooter && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDarkRendered ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              className="flex size-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {isDarkRendered ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
