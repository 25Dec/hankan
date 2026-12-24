'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Grade } from 'ts-fsrs';
import { Download, Moon, Plus, Sun, Upload } from 'lucide-react';
import type { CurriculumDataset, CurriculumLesson, HankanDataset, VocabMapping } from '@/types/vocab';
import {
  deleteOrHideMapping,
  deleteSrsCard,
  exportBackup,
  importBackup,
  loadUserState,
  putCustomMapping,
  putLessonProgress,
  putSrsCard,
  putSrsCardsBatch,
  type LessonProgressRecord,
  type SrsRecord,
} from '@/lib/db';
import { buildSearchIndex, mergeMappings } from '@/lib/search';
import { applyGrade, createSrsRecord, isDue } from '@/lib/srs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { CurriculumView } from '@/components/CurriculumView';
import { LookupView } from '@/components/LookupView';
import { LibraryView } from '@/components/LibraryView';
import { SrsView } from '@/components/SrsView';
import { MappingModal } from '@/components/MappingModal';

type Tab = 'curriculum' | 'lookup' | 'library' | 'srs';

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
}

export function HankanApp() {
  const [tab, setTab] = useState<Tab>('curriculum');
  const [dataset, setDataset] = useState<HankanDataset | null>(null);
  const [curriculum, setCurriculum] = useState<CurriculumDataset | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [srsCards, setSrsCards] = useState<SrsRecord[]>([]);
  const [customMappings, setCustomMappings] = useState<VocabMapping[]>([]);
  const [hiddenMappings, setHiddenMappings] = useState<Set<string>>(new Set());
  const [lessonProgress, setLessonProgress] = useState<LessonProgressRecord[]>([]);

  const [toast, setToast] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [editingMapping, setEditingMapping] = useState<VocabMapping | null>(null);
  const [pairSeed, setPairSeed] = useState<{ hskId?: string; jlptId?: string }>({});
  const [lookupJumpQuery, setLookupJumpQuery] = useState<string | undefined>(undefined);

  const [mounted, setMounted] = useState(false);
  const [storedScheme, setStoredScheme] = useState<'light' | 'dark' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2800);
  };

  useEffect(() => {
    setMounted(true);
    setStoredScheme(getStoredScheme());
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'color-scheme') {
        const next = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null;
        setStoredScheme(next);
        applySchemeMeta(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/data/hankan.json').then((r) => {
        if (!r.ok) throw new Error(`Không tải được dữ liệu (HTTP ${r.status})`);
        return r.json() as Promise<HankanDataset>;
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
  const srsIds = useMemo(() => new Set(srsCards.map((c) => c.mappingId)), [srsCards]);
  const dueCount = useMemo(() => {
    const now = new Date();
    return srsCards.filter((c) => isDue(c, now)).length;
  }, [srsCards]);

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
    if (srsIds.has(mapping.id)) {
      await deleteSrsCard(mapping.id);
      setSrsCards((prev) => prev.filter((c) => c.mappingId !== mapping.id));
      showToast('Đã gỡ khỏi kho SRS');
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
    showToast(`Đã thêm ${fresh.length} thẻ vào SRS`);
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

  async function handleGrade(record: SrsRecord, grade: Grade) {
    const updated = applyGrade(record, grade);
    await putSrsCard(updated);
    setSrsCards((prev) => prev.map((c) => (c.mappingId === updated.mappingId ? updated : c)));
  }

  async function handleRemoveSrs(mappingId: string) {
    await deleteSrsCard(mappingId);
    setSrsCards((prev) => prev.filter((c) => c.mappingId !== mappingId));
    showToast('Đã xóa thẻ SRS');
  }

  async function handleSaveMapping(mapping: VocabMapping, alsoAddToSrs: boolean) {
    await putCustomMapping(mapping);
    setCustomMappings((prev) => [...prev.filter((m) => m.id !== mapping.id), mapping]);
    setHiddenMappings((prev) => {
      if (!prev.has(mapping.id)) return prev;
      const next = new Set(prev);
      next.delete(mapping.id);
      return next;
    });
    if (alsoAddToSrs && !srsIds.has(mapping.id)) {
      const rec = createSrsRecord(mapping);
      await putSrsCard(rec);
      setSrsCards((prev) => [...prev, rec]);
    }
    showToast(alsoAddToSrs ? 'Đã lưu cặp mapping & thêm vào SRS' : 'Đã lưu cặp mapping');
  }

  async function handleDeleteMapping(id: string) {
    const isAuto = index?.autoMappingIds.has(id) ?? false;
    await deleteOrHideMapping(id, isAuto);
    setCustomMappings((prev) => prev.filter((m) => m.id !== id));
    if (isAuto) {
      setHiddenMappings((prev) => new Set(prev).add(id));
    }
    showToast(isAuto ? 'Đã ẩn cặp mapping tự động' : 'Đã xóa cặp mapping tùy chỉnh');
  }

  async function handleExportJson() {
    const payload = await exportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hankan-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã tải xuống file backup JSON');
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as unknown;
      const res = await importBackup(parsed);
      const state = await loadUserState();
      setSrsCards(state.srsCards);
      setCustomMappings(state.customMappings);
      setHiddenMappings(state.hiddenMappings);
      setLessonProgress(state.lessonProgress);
      setBackupOpen(false);
      showToast(
        `Đã khôi phục ${res.srsCount} thẻ SRS, ${res.customCount} mapping & ${res.lessonCount} bài học`,
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi đọc file backup');
    } finally {
      e.target.value = '';
    }
  }

  const isDarkRendered = mounted ? (storedScheme ? storedScheme === 'dark' : getSystemDark()) : false;

  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-20 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold tracking-tight">漢缶 Hankan</span>
            <nav className="flex items-center gap-1" aria-label="Điều hướng chính">
              <Button
                type="button"
                size="sm"
                variant={tab === 'curriculum' ? 'default' : 'ghost'}
                onClick={() => setTab('curriculum')}
              >
                Lộ trình
              </Button>
              <Button
                type="button"
                size="sm"
                variant={tab === 'lookup' ? 'default' : 'ghost'}
                onClick={() => setTab('lookup')}
              >
                Tra cứu
              </Button>
              <Button
                type="button"
                size="sm"
                variant={tab === 'library' ? 'default' : 'ghost'}
                onClick={() => setTab('library')}
              >
                Thư viện
              </Button>
              <Button
                type="button"
                size="sm"
                variant={tab === 'srs' ? 'default' : 'ghost'}
                onClick={() => setTab('srs')}
              >
                <span>Ôn tập SRS</span>
                {dueCount > 0 && (
                  <Badge className="rounded-full bg-emerald-500 px-1.5 text-white">{dueCount}</Badge>
                )}
              </Button>
            </nav>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!dataset}
              onClick={() => {
                setEditingMapping(null);
                setPairSeed({});
                setModalOpen(true);
              }}
            >
              <Plus className="size-3.5" />
              Ghép cặp
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setBackupOpen(true)}>
              Sao lưu
            </Button>
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={handleToggleTheme}
              aria-label={isDarkRendered ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            >
              {isDarkRendered ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-6">
        {loadError && (
          <div className="rounded-2xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
            Lỗi tải dữ liệu: {loadError}
          </div>
        )}

        {!dataset && !loadError && (
          <div className="py-20 text-center text-sm text-muted-foreground">
            Đang nạp dữ liệu Coursera HSK 1–6 &amp; YouTube JLPT N5–N4...
          </div>
        )}

        {dataset && index && tab === 'curriculum' && (
          curriculum ? (
            <CurriculumView
              curriculum={curriculum}
              index={index}
              mappingMap={mappingMap}
              grammarMappingMap={grammarMappingMap}
              srsCards={srsCards}
              dueCount={dueCount}
              lessonProgress={lessonProgress}
              onCompleteLesson={handleCompleteLesson}
              onGoSrs={() => setTab('srs')}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              <p>Không tải được dữ liệu Lộ trình (`public/data/curriculum.json`). Hãy chạy <code>pnpm data:build</code>.</p>
              <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => setTab('lookup')}>
                Chuyển sang Tra cứu
              </Button>
            </div>
          )
        )}

        {dataset && index && tab === 'lookup' && (
          <LookupView
            index={index}
            hskList={dataset.hsk}
            jlptList={dataset.jlpt}
            mappings={effectiveMappings}
            srsIds={srsIds}
            externalQuery={lookupJumpQuery}
            onToggleSrs={(m) => void handleToggleSrs(m)}
            onBulkAddSrs={(list) => void handleBulkAddSrs(list)}
            onEditMapping={(m) => {
              setEditingMapping(m);
              setPairSeed({});
              setModalOpen(true);
            }}
            onPairWord={(seed) => {
              setEditingMapping(null);
              setPairSeed(seed);
              setModalOpen(true);
            }}
          />
        )}

        {tab === 'library' && (
          <LibraryView
            onLookupWord={(w) => {
              setLookupJumpQuery(w);
              setTab('lookup');
            }}
          />
        )}

        {dataset && index && tab === 'srs' && (
          <SrsView
            index={index}
            mappingMap={mappingMap}
            srsCards={srsCards}
            onGrade={handleGrade}
            onRemoveCard={handleRemoveSrs}
            onGoLookup={() => setTab('lookup')}
          />
        )}
      </main>

      {dataset && index && (
        <MappingModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          index={index}
          hskList={dataset.hsk}
          jlptList={dataset.jlpt}
          initialHskId={pairSeed.hskId}
          initialJlptId={pairSeed.jlptId}
          editingMapping={editingMapping}
          onSave={handleSaveMapping}
          onDelete={handleDeleteMapping}
        />
      )}

      <Dialog open={backupOpen} onOpenChange={setBackupOpen}>
        <DialogContent className="w-[min(92vw,26rem)]">
          <DialogHeader>
            <DialogTitle>Sao lưu &amp; Khôi phục (Local-first)</DialogTitle>
            <DialogDescription>
              Toàn bộ tiến độ Lộ trình ({lessonProgress.length} bài), SRS ({srsCards.length} thẻ) và mapping tùy chỉnh ({customMappings.length} cặp) được lưu cục bộ trong IndexedDB trình duyệt.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2.5">
            <Button type="button" className="w-full" onClick={() => void handleExportJson()}>
              <Download className="size-4" />
              Xuất file Backup JSON
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="size-4" />
              Nhập file Backup JSON (ghi đè hiện tại)
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleImportFile(e)}
              className="hidden"
            />
          </div>
        </DialogContent>
      </Dialog>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-xl bg-primary px-4 py-2.5 text-xs font-medium text-primary-foreground shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
