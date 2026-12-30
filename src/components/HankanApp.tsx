'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Rating, type Grade } from 'ts-fsrs';
import {
  Archive,
  Bell,
  BookMarked,
  BookOpen,
  Compass,
  Download,
  Layers,
  Moon,
  Repeat,
  Search,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import type { CurriculumDataset, CurriculumLesson, HankanDataset, VocabMapping } from '@/types/vocab';
import {
  clearLessonProgress,
  deleteSrsCard,
  exportBackup,
  importBackup,
  loadUserState,
  putLessonProgress,
  putLessonProgressBatch,
  putSrsCard,
  putSrsCardsBatch,
  type LessonProgressRecord,
  type SrsRecord,
} from '@/lib/db';
import { buildSearchIndex, hydrateHankanDataset, mergeMappings } from '@/lib/search';
import { applyGrade, createSrsRecord, isDue } from '@/lib/srs';
import {
  buildWidgetQueue,
  consumePendingOpenWordFromNative,
  consumePendingWidgetGradesFromNative,
  DEFAULT_WIDGET_SETTINGS,
  isAndroidNativeApp,
  loadWidgetSettings,
  requestLockscreenNotificationPermission,
  saveWidgetSettings,
  showLockscreenStudyNow,
  syncWidgetQueueToNative,
  type WidgetSettings,
} from '@/lib/native-widget-bridge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { CurriculumView } from '@/components/CurriculumView';
import { HskCourseView } from '@/components/HskCourseView';
import { MinnaN5View } from '@/components/MinnaN5View';
import { LookupView } from '@/components/LookupView';
import { LibraryView } from '@/components/LibraryView';
import { SrsView } from '@/components/SrsView';

type Tab = 'curriculum' | 'hsk' | 'n5' | 'lookup' | 'library' | 'srs';

const VALID_TABS = new Set<Tab>(['curriculum', 'hsk', 'n5', 'lookup', 'library', 'srs']);
const FONT_SCALES = [16, 18, 20] as const;
const FONT_SCALE_LABELS = ['100%', '112%', '125%'] as const;
const FONT_STORAGE_KEY = 'hankan_font_scale';

interface ToastState {
  msg: string;
  tone?: 'default' | 'error';
  undo?: () => Promise<void> | void;
}

interface PendingImport {
  raw: unknown;
  srsCount: number;
  lessonCount: number;
  customCount: number;
}

function getSystemDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function getStoredScheme(): 'light' | 'dark' | null {
  if (typeof window === 'undefined') return null;
  try {
    const v = localStorage.getItem('color-scheme');
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null;
  }
}

function applySchemeMeta(scheme: 'light' | 'dark' | null) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) meta.content = scheme ?? 'light dark';
  if (scheme) document.documentElement.dataset.theme = scheme;
  else delete document.documentElement.dataset.theme;
}

function parseUrlState(): { tab: Tab; lessonId: string | null } {
  if (typeof window === 'undefined') return { tab: 'curriculum', lessonId: null };
  const params = new URLSearchParams(window.location.search);
  const rawTab = params.get('tab') as Tab | null;
  const tab = rawTab && VALID_TABS.has(rawTab) ? rawTab : 'curriculum';
  const lessonId = params.get('lesson') || null;
  return { tab, lessonId };
}

function writeUrlState(tab: Tab, lessonId: string | null) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (tab === 'curriculum') url.searchParams.delete('tab');
  else url.searchParams.set('tab', tab);
  if (lessonId && (tab === 'curriculum' || tab === 'hsk' || tab === 'n5')) url.searchParams.set('lesson', lessonId);
  else url.searchParams.delete('lesson');
  window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
}

export function HankanApp() {
  const [tab, setTab] = useState<Tab>('curriculum');
  const [curriculumLessonId, setCurriculumLessonId] = useState<string | null>(null);
  const [hskLessonId, setHskLessonId] = useState<string | null>(null);
  const [n5LessonNum, setN5LessonNum] = useState<number | null>(null);
  const [dataset, setDataset] = useState<HankanDataset | null>(null);
  const [curriculum, setCurriculum] = useState<CurriculumDataset | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [srsCards, setSrsCards] = useState<SrsRecord[]>([]);
  const [customMappings, setCustomMappings] = useState<VocabMapping[]>([]);
  const [hiddenMappings, setHiddenMappings] = useState<Set<string>>(new Set());
  const [lessonProgress, setLessonProgress] = useState<LessonProgressRecord[]>([]);

  const [toast, setToast] = useState<ToastState | null>(null);
  const [backupOpen, setBackupOpen] = useState(false);
  const [widgetOpen, setWidgetOpen] = useState(false);
  const [isAndroidNative, setIsAndroidNative] = useState(false);
  const [widgetSettings, setWidgetSettings] = useState<WidgetSettings>(DEFAULT_WIDGET_SETTINGS);
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(null);
  const [lookupJump, setLookupJump] = useState<{ word: string; seq: number } | null>(null);

  const [mounted, setMounted] = useState(false);
  const [storedScheme, setStoredScheme] = useState<'light' | 'dark' | null>(null);
  const [systemDark, setSystemDark] = useState(false);
  const [fontScale, setFontScale] = useState<0 | 1 | 2>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const dismissToast = () => {
    setToast(null);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  };

  const showToast = (msg: string, opts?: { tone?: 'default' | 'error'; undo?: () => Promise<void> | void }) => {
    setToast({ msg, tone: opts?.tone, undo: opts?.undo });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    const delay = opts?.tone === 'error' ? 7000 : opts?.undo ? 6000 : 3200;
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, delay);
  };

  useEffect(() => {
    setMounted(true);
    setStoredScheme(getStoredScheme());
    setSystemDark(getSystemDark());
    setIsAndroidNative(isAndroidNativeApp());
    setWidgetSettings(loadWidgetSettings());
    try {
      const savedScale = Number(localStorage.getItem(FONT_STORAGE_KEY));
      if (savedScale === 0 || savedScale === 1 || savedScale === 2) {
        setFontScale(savedScale);
        document.documentElement.style.fontSize = `${FONT_SCALES[savedScale]}px`;
      }
    } catch {
      // Ignore storage errors
    }

    const initial = parseUrlState();
    setTab(initial.tab);
    if (initial.tab === 'curriculum' && initial.lessonId) setCurriculumLessonId(initial.lessonId);
    if (initial.tab === 'hsk' && initial.lessonId) setHskLessonId(initial.lessonId);
    if (initial.tab === 'n5' && initial.lessonId) {
      const parsedNum = Number(initial.lessonId);
      if (Number.isInteger(parsedNum) && parsedNum >= 1 && parsedNum <= 50) setN5LessonNum(parsedNum);
    }

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onMqChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onMqChange);

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'color-scheme') {
        const next = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null;
        setStoredScheme(next);
        applySchemeMeta(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      mq.removeEventListener('change', onMqChange);
      window.removeEventListener('storage', onStorage);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const activeLesson =
      tab === 'curriculum'
        ? curriculumLessonId
        : tab === 'hsk'
          ? hskLessonId
          : tab === 'n5' && n5LessonNum
            ? String(n5LessonNum)
            : null;
    writeUrlState(tab, activeLesson);
  }, [mounted, tab, curriculumLessonId, hskLessonId, n5LessonNum]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/data/hankan.json').then((r) => {
        if (!r.ok) throw new Error(`Không tải được dữ liệu (HTTP ${r.status})`);
        return r.json().then((raw) => hydrateHankanDataset(raw as HankanDataset));
      }),
      fetch('/data/curriculum.json')
        .then((r) => (r.ok ? (r.json() as Promise<CurriculumDataset>) : null))
        .catch(() => null),
      loadUserState(),
    ])
      .then(([data, curr, userState]) => {
        if (!active) return;
        setDataset(data);
        setCurriculum(curr);
        setSrsCards(userState.srsCards);
        setCustomMappings(userState.customMappings);
        setHiddenMappings(userState.hiddenMappings);
        setLessonProgress(userState.lessonProgress);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      active = false;
    };
  }, []);

  const index = useMemo(() => (dataset ? buildSearchIndex(dataset) : null), [dataset]);
  const effectiveMappings = useMemo(
    () => (dataset ? mergeMappings(dataset.mappings, customMappings, hiddenMappings) : []),
    [dataset, customMappings, hiddenMappings],
  );
  const mappingMap = useMemo(
    () => new Map(effectiveMappings.map((m) => [m.id, m])),
    [effectiveMappings],
  );
  const grammarMappingMap = useMemo(
    () => new Map((dataset?.grammarMappings ?? []).map((g) => [g.id, g])),
    [dataset],
  );
  const validSrsCards = useMemo(() => {
    if (!index) return srsCards;
    return srsCards.filter((c) => {
      if (!index.hskMap.has(c.hskId)) return false;
      if (c.jlptId !== '' && !index.jlptMap.has(c.jlptId)) return false;
      return true;
    });
  }, [srsCards, index]);
  const srsIds = useMemo(() => new Set(validSrsCards.map((c) => c.mappingId)), [validSrsCards]);
  const dueCount = useMemo(() => {
    const now = new Date();
    return validSrsCards.filter((c) => isDue(c, now)).length;
  }, [validSrsCards]);

  // Bidirectional Android Widget & Lock-Screen Notification sync
  useEffect(() => {
    if (!isAndroidNative || !index) return;
    const { cards, dueCount: dCount } = buildWidgetQueue(
      index.hskMap,
      index.jlptMap,
      mappingMap,
      effectiveMappings,
      validSrsCards,
      widgetSettings,
    );
    void syncWidgetQueueToNative(cards, dCount, widgetSettings);
  }, [isAndroidNative, index, mappingMap, effectiveMappings, validSrsCards, widgetSettings]);

  useEffect(() => {
    if (!isAndroidNative || !dataset) return;
    const applyPendingGrades = async () => {
      const pending = await consumePendingWidgetGradesFromNative();
      if (pending.length === 0) return;
      // Read fresh IndexedDB state so resuming from background never overwrites recently added cards
      const latest = await loadUserState();
      const byId = new Map(latest.srsCards.map((c) => [c.mappingId, c]));
      const updated: SrsRecord[] = [];
      for (const g of pending) {
        const base =
          byId.get(g.mappingId) ??
          createSrsRecord(
            { id: g.mappingId, hskId: g.hskId, jlptId: g.jlptId },
            new Date(g.gradedAt),
          );
        const graded = applyGrade(base, Rating.Good, new Date(g.gradedAt));
        byId.set(g.mappingId, graded);
        updated.push(graded);
      }
      if (updated.length > 0) {
        await putSrsCardsBatch(updated);
        setSrsCards([...byId.values()]);
        showToast(`Đã đồng bộ ${updated.length} thẻ ôn từ Widget/Màn hình khóa.`);
      }
    };
    void applyPendingGrades();
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        void applyPendingGrades();
        void consumePendingOpenWordFromNative().then((word) => {
          if (word) {
            setLookupJump({ word, seq: Date.now() });
            setTab('lookup');
          }
        });
      }
    };
    const onOpenWord = (e: Event) => {
      const word = (e as CustomEvent<string>).detail;
      if (typeof word === 'string' && word.trim()) {
        setLookupJump({ word: word.trim(), seq: Date.now() });
        setTab('lookup');
      }
    };
    void consumePendingOpenWordFromNative().then((word) => {
      if (word) {
        setLookupJump({ word, seq: Date.now() });
        setTab('lookup');
      }
    });
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('hankan:open-word', onOpenWord);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('hankan:open-word', onOpenWord);
    };
  }, [isAndroidNative, dataset]);

  const handleUpdateWidgetSettings = async (patch: Partial<WidgetSettings>) => {
    let next: WidgetSettings = { ...widgetSettings, ...patch };
    if (patch.lockscreenEnabled || patch.remindOnScreenOn) {
      const granted = await requestLockscreenNotificationPermission();
      if (!granted) {
        showToast('Cần cấp quyền thông báo để hiện thẻ học trên màn hình khóa.', { tone: 'error' });
        next = {
          ...next,
          ...(patch.lockscreenEnabled ? { lockscreenEnabled: false } : {}),
          ...(patch.remindOnScreenOn ? { remindOnScreenOn: false } : {}),
        };
      }
    }
    setWidgetSettings(next);
    saveWidgetSettings(next);
  };

  function handleToggleTheme() {
    const sysDark = getSystemDark();
    const currentlyDark = storedScheme ? storedScheme === 'dark' : sysDark;
    const target: 'light' | 'dark' = currentlyDark ? 'light' : 'dark';
    const matchesSystem = (target === 'dark') === sysDark;
    const next = matchesSystem ? null : target;
    try {
      if (next) localStorage.setItem('color-scheme', next);
      else localStorage.removeItem('color-scheme');
    } catch {
      // Storage blocked; still apply in memory.
    }
    setStoredScheme(next);
    applySchemeMeta(next);
  }

  async function handleToggleSrs(mapping: Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>) {
    const existing = srsCards.find((c) => c.mappingId === mapping.id);
    if (existing) {
      await deleteSrsCard(mapping.id);
      setSrsCards((prev) => prev.filter((c) => c.mappingId !== mapping.id));
      showToast('Đã gỡ khỏi kho SRS', {
        undo: async () => {
          await putSrsCard(existing);
          setSrsCards((prev) => [...prev.filter((c) => c.mappingId !== existing.mappingId), existing]);
        },
      });
    } else {
      const rec = createSrsRecord(mapping);
      await putSrsCard(rec);
      setSrsCards((prev) => [...prev, rec]);
      showToast('Đã thêm vào kho SRS');
    }
  }

  async function handleBulkAddSrs(mappingsToAdd: Array<Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>>) {
    const fresh = mappingsToAdd.filter((m) => !srsIds.has(m.id)).map((m) => createSrsRecord(m));
    if (fresh.length === 0) return;
    await putSrsCardsBatch(fresh);
    setSrsCards((prev) => [...prev, ...fresh]);
    const addedIds = new Set(fresh.map((r) => r.mappingId));
    showToast(`Đã thêm ${fresh.length} thẻ vào SRS`, {
      undo: async () => {
        for (const id of addedIds) await deleteSrsCard(id);
        setSrsCards((prev) => prev.filter((c) => !addedIds.has(c.mappingId)));
      },
    });
  }

  async function handleCompleteLesson(
    lesson: CurriculumLesson,
    srsEntries: Array<Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>>,
    quizResult?: { score: number; total: number },
  ): Promise<{ addedSrs: number }> {
    const fresh = srsEntries.filter((m) => !srsIds.has(m.id)).map((m) => createSrsRecord(m));
    if (fresh.length > 0) {
      await putSrsCardsBatch(fresh);
      setSrsCards((prev) => [...prev, ...fresh]);
    }
    const rec: LessonProgressRecord = {
      lessonId: lesson.id,
      completedAt: Date.now(),
      ...(quizResult ? { quizScore: quizResult.score, quizTotal: quizResult.total } : {}),
      addedSrsCount: fresh.length,
    };
    await putLessonProgress(rec);
    setLessonProgress((prev) => [...prev.filter((p) => p.lessonId !== lesson.id), rec]);
    showToast(
      fresh.length > 0
        ? `Hoàn thành bài & đã nạp ${fresh.length} thẻ vào SRS`
        : 'Đã đánh dấu hoàn thành bài học',
    );
    return { addedSrs: fresh.length };
  }

  async function handleCompletePathStep(lessonId: string) {
    const rec: LessonProgressRecord = {
      lessonId,
      completedAt: Date.now(),
    };
    await putLessonProgress(rec);
    setLessonProgress((prev) => [...prev.filter((p) => p.lessonId !== lessonId), rec]);
    showToast('Đã đánh dấu hoàn thành bước học');
  }

  async function handleResetProgress() {
    if (lessonProgress.length === 0) return;
    const snapshot = [...lessonProgress];
    await clearLessonProgress();
    setLessonProgress([]);
    setCurriculumLessonId(null);
    showToast(`Đã đặt lại tiến độ ${snapshot.length} bước học`, {
      undo: async () => {
        await putLessonProgressBatch(snapshot);
        setLessonProgress(snapshot);
      },
    });
  }

  async function handleGrade(record: SrsRecord, grade: Grade) {
    const updated = applyGrade(record, grade);
    await putSrsCard(updated);
    setSrsCards((prev) => prev.map((c) => (c.mappingId === updated.mappingId ? updated : c)));
  }

  async function handleRemoveSrs(mappingId: string) {
    const existing = srsCards.find((c) => c.mappingId === mappingId);
    if (!existing) return;
    await deleteSrsCard(mappingId);
    setSrsCards((prev) => prev.filter((c) => c.mappingId !== mappingId));
    showToast('Đã xóa thẻ SRS', {
      undo: async () => {
        await putSrsCard(existing);
        setSrsCards((prev) => [...prev.filter((c) => c.mappingId !== existing.mappingId), existing]);
      },
    });
  }

  async function handleExportJson() {
    const payload = await exportBackup();
    if (index) {
      payload.srsCards = payload.srsCards.filter(
        (c) => index.hskMap.has(c.hskId) && (c.jlptId === '' || index.jlptMap.has(c.jlptId)),
      );
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hankan-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã tải xuống file sao lưu JSON');
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as unknown;
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('File sao lưu không đúng định dạng JSON.');
      }
      const p = parsed as Record<string, unknown>;
      const srsCount = Array.isArray(p.srsCards) ? p.srsCards.length : 0;
      const lessonCount = Array.isArray(p.lessonProgress) ? p.lessonProgress.length : 0;
      const customCount = Array.isArray(p.customMappings) ? p.customMappings.length : 0;
      if (!Array.isArray(p.srsCards) && !Array.isArray(p.lessonProgress) && !Array.isArray(p.customMappings)) {
        throw new Error('File không chứa dữ liệu sao lưu Hankan hợp lệ.');
      }
      setPendingImport({ raw: parsed, srsCount, lessonCount, customCount });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi đọc file sao lưu', { tone: 'error' });
    } finally {
      e.target.value = '';
    }
  }

  async function handleConfirmImport() {
    if (!pendingImport) return;
    try {
      const res = await importBackup(pendingImport.raw);
      const state = await loadUserState();
      setSrsCards(state.srsCards);
      setCustomMappings(state.customMappings);
      setHiddenMappings(state.hiddenMappings);
      setLessonProgress(state.lessonProgress);
      setPendingImport(null);
      setBackupOpen(false);
      showToast(`Đã khôi phục ${res.srsCount} thẻ SRS & ${res.lessonCount} bài học`);
    } catch (err) {
      setPendingImport(null);
      showToast(err instanceof Error ? err.message : 'Không thể khôi phục file sao lưu', { tone: 'error' });
    }
  }

  function selectNavTab(nextTab: Tab) {
    if (nextTab === 'lookup') setLookupJump(null);
    setTab(nextTab);
  }

  const handleSetFontScale = (next: 0 | 1 | 2) => {
    setFontScale(next);
    document.documentElement.style.fontSize = `${FONT_SCALES[next]}px`;
    try {
      localStorage.setItem(FONT_STORAGE_KEY, String(next));
    } catch {}
  };

  const isDarkRendered = mounted ? (storedScheme ? storedScheme === 'dark' : systemDark) : false;

  const navItems: Array<{
    id: Tab;
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }> = [
    { id: 'curriculum', label: 'Lộ trình', mobileLabel: 'Lộ trình', icon: Compass },
    { id: 'hsk', label: 'Học phần HSK', mobileLabel: 'HSK 1–6', icon: Layers },
    { id: 'n5', label: 'Học phần JLPT', mobileLabel: 'JLPT', icon: BookOpen },
    { id: 'lookup', label: 'Tra cứu', mobileLabel: 'Tra cứu', icon: Search },
    { id: 'library', label: 'Thư viện', mobileLabel: 'Thư viện', icon: BookMarked },
    {
      id: 'srs',
      label: 'Ôn tập SRS',
      mobileLabel: 'SRS',
      icon: Repeat,
      badge: dueCount > 0 ? String(dueCount) : undefined,
    },
  ];

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3.5 focus:py-2 focus:text-xs focus:font-semibold focus:text-primary-foreground focus:shadow-lg"
      >
        Bỏ qua đến nội dung chính
      </a>
      {/* Persistent Desktop / Landscape-Tablet Ink-Navy Rail */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-r lg:border-rail-border lg:bg-rail lg:py-6 lg:pr-4 lg:pl-[max(1rem,env(safe-area-inset-left))] lg:pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:text-rail-fg">
        <div className="border-b border-rail-border px-2 pb-4">
          <div className="text-xl font-extrabold tracking-tight text-white">漢缶 Hankan</div>
          <div className="mt-0.5 whitespace-nowrap text-xs text-rail-muted">HSK 1–6 ↔ JLPT N5–N2</div>
        </div>

        <nav aria-label="Điều hướng chính" className="mt-5 flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => selectNavTab(item.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                  active
                    ? 'bg-rail-elevated text-white'
                    : 'text-rail-muted hover:bg-rail-elevated/60 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="size-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span className="rounded-full bg-zh px-2 py-0.5 text-[11px] font-bold tabular-nums text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Utility actions */}
        <div className="mt-auto space-y-2 border-t border-rail-border pt-4">
          <div className="flex h-8 items-center rounded-md border border-rail-border text-xs font-semibold text-rail-muted">
            <button
              type="button"
              disabled={fontScale === 0}
              onClick={() => handleSetFontScale(Math.max(0, fontScale - 1) as 0 | 1 | 2)}
              aria-label="Giảm cỡ chữ"
              className="flex h-full flex-1 items-center justify-center hover:bg-rail-elevated hover:text-white disabled:opacity-35"
            >
              A-
            </button>
            <span className="border-x border-rail-border px-2.5 tabular-nums text-[11px]">
              {FONT_SCALE_LABELS[fontScale]}
            </span>
            <button
              type="button"
              disabled={fontScale === 2}
              onClick={() => handleSetFontScale(Math.min(2, fontScale + 1) as 0 | 1 | 2)}
              aria-label="Tăng cỡ chữ"
              className="flex h-full flex-1 items-center justify-center hover:bg-rail-elevated hover:text-white disabled:opacity-35"
            >
              A+
            </button>
          </div>

          {isAndroidNative && (
            <button
              type="button"
              onClick={() => setWidgetOpen(true)}
              className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-rail-border px-2.5 text-xs font-medium text-rail-muted transition-colors hover:bg-rail-elevated hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <Bell className="size-3.5" />
              Widget &amp; Màn hình khóa
            </button>
          )}

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setPendingImport(null);
                setBackupOpen(true);
              }}
              className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md border border-rail-border px-2.5 text-xs font-medium text-rail-muted transition-colors hover:bg-rail-elevated hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <Archive className="size-3.5" />
              Sao lưu
            </button>
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={isDarkRendered ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              className="flex size-9 items-center justify-center rounded-md border border-rail-border text-rail-muted transition-colors hover:bg-rail-elevated hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              {isDarkRendered ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile & Portrait-Tablet Sticky Ink-Navy Header */}
      <header className="sticky top-0 z-20 border-b border-rail-border bg-rail pt-[env(safe-area-inset-top)] text-rail-fg lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:py-3">
          <span className="shrink-0 text-base font-extrabold tracking-tight text-white">漢缶 Hankan</span>

          {/* Inline single-bar nav on portrait tablets (768px–1023px) */}
          <nav aria-label="Điều hướng máy tính bảng" className="hidden items-center gap-0.5 md:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => selectNavTab(item.id)}
                  className={`flex min-h-10 shrink-0 items-center gap-1 rounded-md px-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active ? 'bg-rail-elevated text-white' : 'text-rail-muted hover:bg-rail-elevated/60 hover:text-white'
                  }`}
                >
                  <Icon className="size-3.5 shrink-0" />
                  <span>{item.mobileLabel}</span>
                  {item.badge && (
                    <span className="rounded-full bg-zh px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            {isAndroidNative && (
              <button
                type="button"
                onClick={() => setWidgetOpen(true)}
                aria-label="Widget và Màn hình khóa"
                className="inline-flex size-9 items-center justify-center rounded-md border border-rail-border text-rail-muted hover:bg-rail-elevated hover:text-white md:size-10"
              >
                <Bell className="size-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => handleSetFontScale(((fontScale + 1) % 3) as 0 | 1 | 2)}
              aria-label={`Đổi cỡ chữ (hiện tại ${FONT_SCALE_LABELS[fontScale]})`}
              className="inline-flex h-9 items-center justify-center rounded-md border border-rail-border px-2 text-xs font-semibold tabular-nums text-rail-muted hover:bg-rail-elevated hover:text-white md:h-10"
            >
              A{fontScale === 0 ? '' : fontScale === 1 ? '+' : '++'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPendingImport(null);
                setBackupOpen(true);
              }}
              aria-label="Sao lưu"
              className="inline-flex size-9 items-center justify-center rounded-md border border-rail-border text-rail-muted hover:bg-rail-elevated hover:text-white md:size-10"
            >
              <Archive className="size-4" />
            </button>
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={isDarkRendered ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              className="inline-flex size-9 items-center justify-center rounded-md border border-rail-border text-rail-muted hover:bg-rail-elevated hover:text-white md:size-10"
            >
              {isDarkRendered ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
        </div>

        {/* Stacked compact nav strip on phones (< 768px) */}
        <div className="border-t border-rail-border md:hidden">
          <nav aria-label="Điều hướng chính di động" className="hsk-tablist gap-0.5 px-2 py-1">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => selectNavTab(item.id)}
                  className={`flex min-h-10 shrink-0 items-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                    active ? 'bg-rail-elevated text-white' : 'text-rail-muted hover:text-white'
                  }`}
                >
                  <span>{item.mobileLabel}</span>
                  {item.badge && (
                    <span className="rounded-full bg-zh px-1.5 text-[10px] font-bold text-white tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Uncoated Paper Workspace */}
      <main id="main-content" tabIndex={-1} className="min-w-0 py-6 pr-[max(1rem,env(safe-area-inset-right))] pb-[max(5rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] sm:px-5 lg:px-6 focus:outline-none">
        <div className="mx-auto max-w-[1440px]">
          {loadError && (
            <div role="alert" className="rounded-xl border border-zh-border bg-zh-soft p-4 text-sm text-zh">
              Lỗi tải dữ liệu: {loadError}
            </div>
          )}

          {!dataset && !loadError && (
            <div role="status" aria-live="polite" className="py-20 text-center text-sm text-muted-foreground">
              Đang nạp dữ liệu HSK 1–6 &amp; JLPT N5–N2...
            </div>
          )}

          {dataset && index && tab === 'curriculum' && (
            curriculum ? (
              <CurriculumView
                curriculum={curriculum}
                index={index}
                mappingMap={mappingMap}
                grammarMappingMap={grammarMappingMap}
                srsCards={validSrsCards}
                lessonProgress={lessonProgress}
                activeLessonId={curriculumLessonId}
                onActiveLessonChange={setCurriculumLessonId}
                onToggleSrs={(m) => void handleToggleSrs(m)}
                onCompleteLesson={handleCompleteLesson}
                onCompletePathStep={handleCompletePathStep}
                onResetProgress={handleResetProgress}
                onGoSrs={() => setTab('srs')}
              />
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
                <p>Không tải được dữ liệu Lộ trình (`public/data/curriculum.json`). Hãy chạy <code>pnpm data:build</code>.</p>
                <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => selectNavTab('lookup')}>
                  Chuyển sang Tra cứu
                </Button>
              </div>
            )
          )}

          {dataset && index && tab === 'hsk' && (
            curriculum ? (
              <HskCourseView
                curriculum={curriculum}
                index={index}
                mappingMap={mappingMap}
                grammarMappingMap={grammarMappingMap}
                lessonProgress={lessonProgress}
                srsIds={srsIds}
                activeLessonId={hskLessonId}
                onActiveLessonChange={setHskLessonId}
                onToggleSrs={(m) => void handleToggleSrs(m)}
              />
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
                <p>Không tải được dữ liệu Học phần HSK (`public/data/curriculum.json`). Hãy chạy <code>pnpm data:build</code>.</p>
                <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => selectNavTab('lookup')}>
                  Chuyển sang Tra cứu
                </Button>
              </div>
            )
          )}

          {dataset && index && tab === 'n5' && (
            <MinnaN5View
              index={index}
              mappings={effectiveMappings}
              n3Anchors={curriculum?.n3Anchors ?? []}
              grammarMappingMap={grammarMappingMap}
              srsIds={srsIds}
              activeLessonNum={n5LessonNum}
              onActiveLessonChange={setN5LessonNum}
              onToggleSrs={(m) => void handleToggleSrs(m)}
            />
          )}

          {dataset && index && tab === 'lookup' && (
            <LookupView
              index={index}
              hskList={dataset.hsk}
              jlptList={dataset.jlpt}
              mappings={effectiveMappings}
              srsIds={srsIds}
              customCount={customMappings.length}
              externalJump={lookupJump}
              onToggleSrs={(m) => void handleToggleSrs(m)}
              onBulkAddSrs={(list) => void handleBulkAddSrs(list)}
            />
          )}

          {tab === 'library' && (
            <LibraryView
              onLookupWord={(w) => {
                setLookupJump({ word: w, seq: Date.now() });
                setTab('lookup');
              }}
            />
          )}

          {dataset && index && tab === 'srs' && (
            <SrsView
              index={index}
              mappingMap={mappingMap}
              srsCards={validSrsCards}
              customCount={customMappings.length}
              onGrade={handleGrade}
              onRemoveCard={handleRemoveSrs}
              onGoLookup={() => selectNavTab('lookup')}
              onGoCurriculum={() => selectNavTab('curriculum')}
            />
          )}
        </div>
      </main>

      <Dialog
        open={backupOpen}
        onOpenChange={(open) => {
          setBackupOpen(open);
          if (!open) setPendingImport(null);
        }}
      >
        <DialogContent className="w-[min(92vw,26rem)]">
          <DialogHeader>
            <DialogTitle>Sao lưu &amp; Khôi phục</DialogTitle>
            <DialogDescription>
              Tiến độ ({lessonProgress.length} bài) và kho SRS ({validSrsCards.length} thẻ)
              {customMappings.length > 0 ? ` cùng ${customMappings.length} cặp tùy chỉnh` : ''} được lưu trên trình duyệt này.
            </DialogDescription>
          </DialogHeader>

          {pendingImport ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-warn-border bg-warn-soft p-3 text-xs leading-relaxed text-warn">
                <strong>Xác nhận ghi đè dữ liệu hiện tại?</strong>
                <div className="mt-1 tabular-nums">
                  Hiện tại: {validSrsCards.length} thẻ SRS · {lessonProgress.length} bài học
                  <br />
                  File nhập: {pendingImport.srsCount} thẻ SRS · {pendingImport.lessonCount} bài học
                  {pendingImport.customCount > 0 ? ` · ${pendingImport.customCount} cặp tùy chỉnh` : ''}
                </div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setPendingImport(null)}>
                  Hủy
                </Button>
                <Button type="button" variant="destructive" size="sm" onClick={() => void handleConfirmImport()}>
                  Ghi đè &amp; Khôi phục
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <Button type="button" className="w-full" onClick={() => void handleExportJson()}>
                <Download className="size-4" />
                Xuất file sao lưu JSON
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="size-4" />
                Nhập file sao lưu JSON...
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={(e) => void handleImportFile(e)}
                className="hidden"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={widgetOpen} onOpenChange={setWidgetOpen}>
        <DialogContent className="w-[min(92vw,26rem)]">
          <DialogHeader>
            <DialogTitle>Widget &amp; Màn hình khóa</DialogTitle>
            <DialogDescription>
              Ưu tiên thẻ SRS đến hạn ({dueCount} thẻ), sau đó tự xoay vòng từ vựng theo cấp độ bạn chọn.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 text-xs">
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-border-subtle bg-muted/40 px-3 py-2.5">
              <span>
                <strong className="block text-foreground">Thẻ học trên màn hình khóa</strong>
                <span className="text-muted-foreground">Hiện thông báo im lặng có nút Hiện nghĩa / Đã nhớ</span>
              </span>
              <input
                type="checkbox"
                checked={widgetSettings.lockscreenEnabled}
                onChange={(e) => void handleUpdateWidgetSettings({ lockscreenEnabled: e.target.checked })}
                className="size-4 accent-primary"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-border-subtle bg-muted/40 px-3 py-2.5">
              <span>
                <strong className="block text-foreground">Nhắc lại từ hiện tại khi bật màn hình</strong>
                <span className="text-muted-foreground">Tự hiện lại từ đang học mỗi lần mở sáng màn hình</span>
              </span>
              <input
                type="checkbox"
                checked={widgetSettings.remindOnScreenOn}
                onChange={(e) => void handleUpdateWidgetSettings({ remindOnScreenOn: e.target.checked })}
                className="size-4 accent-primary"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-border-subtle bg-muted/40 px-3 py-2.5">
              <span>
                <strong className="block text-foreground">Ẩn nghĩa mặc định</strong>
                <span className="text-muted-foreground">Tự nhớ trước rồi bấm Hiện nghĩa kiểm tra</span>
              </span>
              <input
                type="checkbox"
                checked={widgetSettings.hideMeaningByDefault}
                onChange={(e) => void handleUpdateWidgetSettings({ hideMeaningByDefault: e.target.checked })}
                className="size-4 accent-primary"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-border-subtle bg-muted/40 px-3 py-2.5">
              <span>
                <strong className="block text-foreground">Giờ yên tĩnh (23:00 – 07:00)</strong>
                <span className="text-muted-foreground">Tạm dừng đổi từ vào ban đêm</span>
              </span>
              <input
                type="checkbox"
                checked={widgetSettings.quietHoursEnabled}
                onChange={(e) => void handleUpdateWidgetSettings({ quietHoursEnabled: e.target.checked })}
                className="size-4 accent-primary"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <span className="font-medium text-muted-foreground">Chu kỳ đổi từ</span>
                <select
                  value={widgetSettings.intervalMinutes}
                  onChange={(e) =>
                    void handleUpdateWidgetSettings({
                      intervalMinutes: Number(e.target.value) as 30 | 60 | 120,
                    })
                  }
                  className="h-9 w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
                >
                  <option value={30}>Mỗi 30 phút</option>
                  <option value={60}>Mỗi 1 giờ</option>
                  <option value={120}>Mỗi 2 giờ</option>
                </select>
              </div>
              <div className="space-y-1">
                <span className="font-medium text-muted-foreground">Nguồn xoay vòng</span>
                <select
                  value={widgetSettings.fallbackScope}
                  onChange={(e) =>
                    void handleUpdateWidgetSettings({
                      fallbackScope: e.target.value as WidgetSettings['fallbackScope'],
                    })
                  }
                  className="h-9 w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
                >
                  <option value="all">Tất cả HSK ↔ JLPT</option>
                  <option value="n5">Ưu tiên JLPT N5</option>
                  <option value="n4">Ưu tiên JLPT N4</option>
                  <option value="n3">Ưu tiên JLPT N3</option>
                  <option value="n2">Ưu tiên JLPT N2</option>
                </select>
              </div>
            </div>

            {(widgetSettings.lockscreenEnabled || widgetSettings.remindOnScreenOn) && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => void showLockscreenStudyNow()}
              >
                Hiện thử thẻ trên màn hình khóa ngay
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {toast && (
        <div
          role={toast.tone === 'error' ? 'alert' : 'status'}
          aria-live={toast.tone === 'error' ? 'assertive' : 'polite'}
          className={`fixed right-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-50 flex max-w-[min(90vw,28rem)] items-center gap-3 rounded-lg border px-4 py-2.5 text-xs font-semibold ${
            toast.tone === 'error'
              ? 'border-zh-border bg-zh-soft text-zh'
              : 'border-rail-border bg-rail text-white'
          }`}
        >
          <span className="min-w-0 flex-1">{toast.msg}</span>
          {toast.undo && (
            <button
              type="button"
              onClick={() => {
                const fn = toast.undo;
                dismissToast();
                if (fn) void fn();
              }}
              className="shrink-0 underline underline-offset-2 hover:opacity-80"
            >
              Hoàn tác
            </button>
          )}
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Đóng thông báo"
            className="shrink-0 opacity-75 hover:opacity-100"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
