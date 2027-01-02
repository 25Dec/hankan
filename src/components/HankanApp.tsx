'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Rating, type Grade } from 'ts-fsrs';
import {
  Download,
  Menu,
  Moon,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import type {
  CurriculumDataset,
  CurriculumLesson,
  CurriculumStageId,
  HankanDataset,
  JlptGrammarLevel,
  VocabMapping,
} from '@/types/vocab';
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
import { ObsidianSidebar } from '@/components/ObsidianSidebar';
import { ObsidianRightPane } from '@/components/ObsidianRightPane';

const TabLoadingFallback = () => (
  <div role="status" aria-live="polite" className="py-20 text-center text-sm text-muted-foreground">
    Đang tải giao diện...
  </div>
);

const HskCourseView = dynamic(
  () => import('@/components/HskCourseView').then((m) => m.HskCourseView),
  { loading: TabLoadingFallback },
);
const MinnaN5View = dynamic(
  () => import('@/components/MinnaN5View').then((m) => m.MinnaN5View),
  { loading: TabLoadingFallback },
);
const LookupView = dynamic(
  () => import('@/components/LookupView').then((m) => m.LookupView),
  { loading: TabLoadingFallback },
);
const LibraryView = dynamic(
  () => import('@/components/LibraryView').then((m) => m.LibraryView),
  { loading: TabLoadingFallback },
);
const HanziAtlasView = dynamic(
  () => import('@/components/HanziAtlasView').then((m) => m.HanziAtlasView),
  { loading: TabLoadingFallback },
);
const SrsView = dynamic(
  () => import('@/components/SrsView').then((m) => m.SrsView),
  { loading: TabLoadingFallback },
);

type Tab = 'curriculum' | 'hsk' | 'n5' | 'lookup' | 'atlas' | 'library' | 'srs';

const VALID_TABS = new Set<Tab>(['curriculum', 'hsk', 'n5', 'lookup', 'atlas', 'library', 'srs']);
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [curriculumStage, setCurriculumStage] = useState<CurriculumStageId>(1);
  const [hskStage, setHskStage] = useState<CurriculumStageId>(1);
  const [jlptLevel, setJlptLevel] = useState<JlptGrammarLevel>('N5');
  const [curriculumLessonId, setCurriculumLessonId] = useState<string | null>(null);
  const [hskLessonId, setHskLessonId] = useState<string | null>(null);
  const [n5LessonNum, setN5LessonNum] = useState<number | null>(null);
  const [dataset, setDataset] = useState<HankanDataset | null>(null);
  const [curriculum, setCurriculum] = useState<CurriculumDataset | null>(null);
  const [fullCurriculumReady, setFullCurriculumReady] = useState(false);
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
  const [atlasChar, setAtlasChar] = useState<string | null>(null);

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

    // Stage 1 (fast boot ~200 KB): unlock Lộ trình & user progress immediately
    Promise.all([
      fetch('/data/curriculum-boot.json')
        .then((r) => (r.ok ? (r.json() as Promise<CurriculumDataset>) : null))
        .catch(() => null),
      loadUserState().catch(() => null),
    ]).then(([bootCurr, userState]) => {
      if (!active) return;
      if (bootCurr) setCurriculum((prev) => prev ?? bootCurr);
      if (userState) {
        setSrsCards(userState.srsCards);
        setCustomMappings(userState.customMappings);
        setHiddenMappings(userState.hiddenMappings);
        setLessonProgress(userState.lessonProgress);
      }
    });

    // Stage 2 (background full payload): stream full dictionary + full curriculum without blocking first paint
    Promise.all([
      fetch('/data/hankan.json').then((r) => {
        if (!r.ok) throw new Error(`Không tải được dữ liệu (HTTP ${r.status})`);
        return r.json().then((raw) => hydrateHankanDataset(raw as HankanDataset));
      }),
      fetch('/data/curriculum.json')
        .then((r) => (r.ok ? (r.json() as Promise<CurriculumDataset>) : null))
        .catch(() => null),
    ])
      .then(([data, fullCurr]) => {
        if (!active) return;
        setDataset(data);
        if (fullCurr) {
          setCurriculum(fullCurr);
          setFullCurriculumReady(true);
        }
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
      new Date(),
      curriculum,
    );
    void syncWidgetQueueToNative(cards, dCount, widgetSettings);
  }, [isAndroidNative, index, mappingMap, effectiveMappings, validSrsCards, widgetSettings, curriculum]);

  useEffect(() => {
    if (!isAndroidNative || !dataset) return;
    let alive = true;
    let syncing = false;
    const applyPendingGrades = async () => {
      if (syncing) return;
      syncing = true;
      try {
        const pending = await consumePendingWidgetGradesFromNative();
        if (!alive || pending.length === 0) return;
        // Read fresh IndexedDB state so resuming from background never overwrites recently added cards
        const latest = await loadUserState();
        if (!alive) return;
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
          if (!alive) return;
          setSrsCards([...byId.values()]);
          showToast(`Đã đồng bộ ${updated.length} thẻ ôn từ Widget/Màn hình khóa.`);
        }
      } catch {
        if (alive) showToast('Không thể đồng bộ kết quả từ Widget.', { tone: 'error' });
      } finally {
        syncing = false;
      }
    };
    const checkPendingOpenWord = () => {
      void consumePendingOpenWordFromNative()
        .then((word) => {
          if (alive && word) {
            setLookupJump({ word, seq: Date.now() });
            setTab('lookup');
          }
        })
        .catch(() => {});
    };
    void applyPendingGrades();
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        void applyPendingGrades();
        checkPendingOpenWord();
      }
    };
    const onOpenWord = (e: Event) => {
      const word = (e as CustomEvent<string>).detail;
      if (typeof word === 'string' && word.trim()) {
        setLookupJump({ word: word.trim(), seq: Date.now() });
        setTab('lookup');
      }
    };
    checkPendingOpenWord();
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('hankan:open-word', onOpenWord);
    return () => {
      alive = false;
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
    try {
      const existing = srsCards.find((c) => c.mappingId === mapping.id);
      if (existing) {
        await deleteSrsCard(mapping.id);
        setSrsCards((prev) => prev.filter((c) => c.mappingId !== mapping.id));
        showToast('Đã gỡ khỏi kho SRS', {
          undo: async () => {
            try {
              await putSrsCard(existing);
              setSrsCards((prev) => [...prev.filter((c) => c.mappingId !== existing.mappingId), existing]);
            } catch {
              showToast('Không thể hoàn tác thẻ SRS.', { tone: 'error' });
            }
          },
        });
      } else {
        const rec = createSrsRecord(mapping);
        await putSrsCard(rec);
        setSrsCards((prev) => [...prev.filter((c) => c.mappingId !== rec.mappingId), rec]);
        showToast('Đã thêm vào kho SRS');
      }
    } catch {
      showToast('Không thể lưu dữ liệu SRS vào thiết bị.', { tone: 'error' });
    }
  }

  async function handleBulkAddSrs(mappingsToAdd: Array<Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>>) {
    const fresh = mappingsToAdd.filter((m) => !srsIds.has(m.id)).map((m) => createSrsRecord(m));
    if (fresh.length === 0) return;
    try {
      await putSrsCardsBatch(fresh);
      const addedIds = new Set(fresh.map((r) => r.mappingId));
      setSrsCards((prev) => [...prev.filter((c) => !addedIds.has(c.mappingId)), ...fresh]);
      showToast(`Đã thêm ${fresh.length} thẻ vào SRS`, {
        undo: async () => {
          try {
            for (const id of addedIds) await deleteSrsCard(id);
            setSrsCards((prev) => prev.filter((c) => !addedIds.has(c.mappingId)));
          } catch {
            showToast('Không thể hoàn tác thao tác thêm SRS.', { tone: 'error' });
          }
        },
      });
    } catch {
      showToast('Không thể thêm hàng loạt vào SRS.', { tone: 'error' });
    }
  }

  async function handleCompleteLesson(
    lesson: CurriculumLesson,
    srsEntries: Array<Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>>,
    quizResult?: { score: number; total: number },
  ): Promise<{ addedSrs: number }> {
    const fresh = srsEntries.filter((m) => !srsIds.has(m.id)).map((m) => createSrsRecord(m));
    try {
      if (fresh.length > 0) {
        await putSrsCardsBatch(fresh);
        const addedIds = new Set(fresh.map((r) => r.mappingId));
        setSrsCards((prev) => [...prev.filter((c) => !addedIds.has(c.mappingId)), ...fresh]);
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
    } catch {
      showToast('Không thể lưu tiến độ bài học vào thiết bị.', { tone: 'error' });
      return { addedSrs: 0 };
    }
  }

  async function handleCompletePathStep(lessonId: string) {
    const rec: LessonProgressRecord = {
      lessonId,
      completedAt: Date.now(),
    };
    try {
      await putLessonProgress(rec);
      setLessonProgress((prev) => [...prev.filter((p) => p.lessonId !== lessonId), rec]);
      showToast('Đã đánh dấu hoàn thành bước học');
    } catch {
      showToast('Không thể lưu tiến độ bước học.', { tone: 'error' });
    }
  }

  async function handleResetProgress() {
    if (lessonProgress.length === 0) return;
    const snapshot = [...lessonProgress];
    try {
      await clearLessonProgress();
      setLessonProgress([]);
      setCurriculumLessonId(null);
      showToast(`Đã đặt lại tiến độ ${snapshot.length} bước học`, {
        undo: async () => {
          try {
            await putLessonProgressBatch(snapshot);
            setLessonProgress(snapshot);
          } catch {
            showToast('Không thể khôi phục tiến độ.', { tone: 'error' });
          }
        },
      });
    } catch {
      showToast('Không thể đặt lại tiến độ.', { tone: 'error' });
    }
  }

  async function handleGrade(record: SrsRecord, grade: Grade) {
    try {
      const updated = applyGrade(record, grade);
      await putSrsCard(updated);
      setSrsCards((prev) => prev.map((c) => (c.mappingId === updated.mappingId ? updated : c)));
    } catch {
      showToast('Không thể lưu kết quả ôn tập SRS.', { tone: 'error' });
    }
  }

  async function handleRemoveSrs(mappingId: string) {
    const existing = srsCards.find((c) => c.mappingId === mappingId);
    if (!existing) return;
    try {
      await deleteSrsCard(mappingId);
      setSrsCards((prev) => prev.filter((c) => c.mappingId !== mappingId));
      showToast('Đã xóa thẻ SRS', {
        undo: async () => {
          try {
            await putSrsCard(existing);
            setSrsCards((prev) => [...prev.filter((c) => c.mappingId !== existing.mappingId), existing]);
          } catch {
            showToast('Không thể hoàn tác xóa thẻ SRS.', { tone: 'error' });
          }
        },
      });
    } catch {
      showToast('Không thể xóa thẻ SRS.', { tone: 'error' });
    }
  }

  async function handleExportJson() {
    try {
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
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
      showToast('Đã tải xuống file sao lưu JSON');
    } catch {
      showToast('Không thể xuất file sao lưu JSON.', { tone: 'error' });
    }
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
    setMobileMenuOpen(false);
  }

  const handleQuickLookup = (word: string) => {
    setLookupJump({ word, seq: Date.now() });
    setTab('lookup');
    setMobileMenuOpen(false);
  };

  const handleOpenAtlas = (char: string) => {
    setAtlasChar(char);
    setTab('atlas');
    setMobileMenuOpen(false);
  };

  const handleSetFontScale = (next: 0 | 1 | 2) => {
    setFontScale(next);
    document.documentElement.style.fontSize = `${FONT_SCALES[next]}px`;
    try {
      localStorage.setItem(FONT_STORAGE_KEY, String(next));
    } catch {}
  };

  const isDarkRendered = mounted ? (storedScheme ? storedScheme === 'dark' : systemDark) : false;
  const dueBadge = dueCount > 0 ? String(dueCount) : undefined;
  const activeStageForGraph = tab === 'hsk' ? hskStage : curriculumStage;

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[232px_minmax(0,1fr)] xl:grid-cols-[232px_minmax(0,1fr)_280px]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3.5 focus:py-2 focus:text-xs focus:font-semibold focus:text-primary-foreground focus:shadow-lg"
      >
        Bỏ qua đến nội dung chính
      </a>

      {/* Left Minimalist Obsidian Sidebar (232px Seamless Desktop Column) */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:bg-background">
        <ObsidianSidebar
          activeTab={tab}
          dueBadge={dueBadge}
          onSelectTab={selectNavTab}
          isDarkRendered={isDarkRendered}
          fontScale={fontScale}
          fontScaleLabel={FONT_SCALE_LABELS[fontScale]}
          isAndroidNative={isAndroidNative}
          onToggleTheme={handleToggleTheme}
          onSetFontScale={handleSetFontScale}
          onOpenBackup={() => {
            setPendingImport(null);
            setBackupOpen(true);
          }}
          onOpenWidget={() => setWidgetOpen(true)}
        />
      </aside>

      {/* Mobile & Tablet (< lg) Obsidian Single-Row Top Bar + Hamburger Drawer */}
      <header className="sticky top-0 z-30 border-b border-rail-border bg-rail pt-[env(safe-area-inset-top)] text-rail-fg lg:hidden">
        <div className="flex h-14 items-center justify-between gap-3 px-4 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
          <button
            type="button"
            onClick={() => selectNavTab('curriculum')}
            className="flex items-center gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
          >
            <span className="inline-flex size-6 items-center justify-center rounded-md bg-primary text-xs font-extrabold text-primary-foreground">
              漢
            </span>
            <span className="text-[15px] font-extrabold tracking-tight text-rail-fg">
              Hankan
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={isDarkRendered ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              className="inline-flex size-9 items-center justify-center rounded-md border border-rail-border bg-background text-rail-muted hover:bg-muted hover:text-rail-fg"
            >
              {isDarkRendered ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
              className="relative inline-flex size-9 items-center justify-center rounded-md border border-rail-border bg-background text-rail-fg hover:bg-muted"
            >
              {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
              {!mobileMenuOpen && dueBadge && (
                <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-zh text-[9px] font-bold text-white tabular-nums">
                  {dueCount > 9 ? '9+' : dueCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Height Hamburger Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu điều hướng Hankan"
          className="fixed inset-x-0 top-[calc(3.5rem+env(safe-area-inset-top))] bottom-0 z-30 border-t border-rail-border bg-rail lg:hidden"
        >
          <ObsidianSidebar
            activeTab={tab}
            dueBadge={dueBadge}
            onSelectTab={selectNavTab}
            showUtilityFooter
            isDarkRendered={isDarkRendered}
            fontScale={fontScale}
            fontScaleLabel={FONT_SCALE_LABELS[fontScale]}
            isAndroidNative={isAndroidNative}
            onToggleTheme={handleToggleTheme}
            onSetFontScale={handleSetFontScale}
            onOpenBackup={() => {
              setMobileMenuOpen(false);
              setPendingImport(null);
              setBackupOpen(true);
            }}
            onOpenWidget={() => {
              setMobileMenuOpen(false);
              setWidgetOpen(true);
            }}
          />
        </div>
      )}

      {/* Center Obsidian Reading & Study Column (Preserving S-Curve) */}
      <main id="main-content" tabIndex={-1} className="min-w-0 py-6 pr-[max(1rem,env(safe-area-inset-right))] pb-[max(5rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] sm:px-6 lg:px-10 focus:outline-none">
        <div className="mx-auto max-w-[960px]">
          {loadError && (
            <div role="alert" className="rounded-xl border border-zh-border bg-zh-soft p-4 text-sm text-zh">
              Lỗi tải dữ liệu: {loadError}
            </div>
          )}

          {!loadError &&
            ((tab === 'curriculum' && !curriculum) ||
              (tab !== 'curriculum' && tab !== 'library' && !dataset)) && (
              <div role="status" aria-live="polite" className="py-20 text-center text-sm text-muted-foreground">
                Đang nạp dữ liệu HSK 1–6 &amp; JLPT N5–N2...
              </div>
            )}

          {tab === 'curriculum' && curriculum && (
            <CurriculumView
              curriculum={curriculum}
              fullCurriculumReady={fullCurriculumReady}
              index={index}
              mappingMap={mappingMap}
              grammarMappingMap={grammarMappingMap}
              srsCards={validSrsCards}
              lessonProgress={lessonProgress}
              activeLessonId={curriculumLessonId}
              onActiveLessonChange={setCurriculumLessonId}
              externalStageId={curriculumStage}
              onStageChange={setCurriculumStage}
              onToggleSrs={(m) => void handleToggleSrs(m)}
              onCompleteLesson={handleCompleteLesson}
              onCompletePathStep={handleCompletePathStep}
              onResetProgress={handleResetProgress}
              onGoSrs={() => setTab('srs')}
            />
          )}

          {dataset && index && tab === 'hsk' && (
            curriculum && fullCurriculumReady ? (
              <HskCourseView
                curriculum={curriculum}
                index={index}
                mappingMap={mappingMap}
                grammarMappingMap={grammarMappingMap}
                lessonProgress={lessonProgress}
                srsIds={srsIds}
                activeLessonId={hskLessonId}
                onActiveLessonChange={setHskLessonId}
                externalStageId={hskStage}
                onStageChange={setHskStage}
                onToggleSrs={(m) => void handleToggleSrs(m)}
              />
            ) : (
              <div role="status" aria-live="polite" className="py-20 text-center text-sm text-muted-foreground">
                Đang nạp học phần HSK 1–6...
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
              externalLevel={jlptLevel}
              onLevelChange={setJlptLevel}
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

          {dataset && tab === 'atlas' && (
            <HanziAtlasView
              hskList={dataset.hsk}
              jlptList={dataset.jlpt}
              initialChar={atlasChar}
              onLookupWord={handleQuickLookup}
            />
          )}

          {tab === 'library' && (
            <LibraryView
              onLookupWord={(w) => {
                setLookupJump({ word: w, seq: Date.now() });
                setTab('lookup');
              }}
              onOpenAtlas={handleOpenAtlas}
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

      {/* Right Sidebar (Obsidian xl+ Column: Utilities + Outline TOC) */}
      <ObsidianRightPane
        activeTab={tab}
        activeStage={activeStageForGraph}
        activeJlptLevel={jlptLevel}
        isDarkRendered={isDarkRendered}
        fontScale={fontScale}
        fontScaleLabel={FONT_SCALE_LABELS[fontScale]}
        isAndroidNative={isAndroidNative}
        onToggleTheme={handleToggleTheme}
        onSetFontScale={handleSetFontScale}
        onOpenBackup={() => {
          setPendingImport(null);
          setBackupOpen(true);
        }}
        onOpenWidget={() => setWidgetOpen(true)}
      />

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
              : 'border-border bg-foreground text-background shadow-md'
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
