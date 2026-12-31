import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Card } from 'ts-fsrs';
import type { VocabMapping } from '../types/vocab';

export interface SrsRecord {
  mappingId: string;
  hskId: string;
  jlptId: string;
  card: Card;
  createdAt: number;
  updatedAt: number;
}

export interface LessonProgressRecord {
  lessonId: string;
  completedAt: number;
  quizScore?: number;
  quizTotal?: number;
  addedSrsCount?: number;
}

export interface BackupPayload {
  schema: 'hankan-backup-v1';
  exportedAt: string;
  srsCards: SrsRecord[];
  customMappings: VocabMapping[];
  hiddenMappings: string[];
  lessonProgress?: LessonProgressRecord[];
}

interface HankanDB extends DBSchema {
  srsCards: { key: string; value: SrsRecord };
  customMappings: { key: string; value: VocabMapping };
  hiddenMappings: { key: string; value: { id: string } };
  lessonProgress: { key: string; value: LessonProgressRecord };
}

let dbPromise: Promise<IDBPDatabase<HankanDB>> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<HankanDB>('hankan-v1', 2, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('srsCards')) {
          db.createObjectStore('srsCards', { keyPath: 'mappingId' });
        }
        if (!db.objectStoreNames.contains('customMappings')) {
          db.createObjectStore('customMappings', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('hiddenMappings')) {
          db.createObjectStore('hiddenMappings', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('lessonProgress')) {
          db.createObjectStore('lessonProgress', { keyPath: 'lessonId' });
        }
      },
      blocking() {
        dbPromise?.then((db) => db.close()).catch(() => {});
        dbPromise = null;
      },
      terminated() {
        dbPromise = null;
      },
    }).catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}

function safeFinite(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}

function hydrateCard(card: Card): Card {
  const dueDate = new Date(card.due);
  const safeDue = Number.isFinite(dueDate.getTime()) ? dueDate : new Date();
  const lastDate = card.last_review ? new Date(card.last_review) : null;
  const hasValidLast = lastDate !== null && Number.isFinite(lastDate.getTime());
  const rawState = card.state;
  const safeState = rawState === 0 || rawState === 1 || rawState === 2 || rawState === 3 ? rawState : 0;
  return {
    ...card,
    due: safeDue,
    state: safeState,
    stability: safeFinite(card.stability, 0),
    difficulty: safeFinite(card.difficulty, 0),
    elapsed_days: safeFinite(card.elapsed_days, 0),
    scheduled_days: safeFinite(card.scheduled_days, 0),
    reps: safeFinite(card.reps, 0),
    lapses: safeFinite(card.lapses, 0),
    learning_steps: safeFinite((card as { learning_steps?: unknown }).learning_steps, 0),
    ...(hasValidLast ? { last_review: lastDate } : { last_review: undefined }),
  };
}

function isValidSrsRecord(r: unknown): r is SrsRecord {
  if (!r || typeof r !== 'object') return false;
  const rec = r as Partial<SrsRecord>;
  if (typeof rec.mappingId !== 'string' || !rec.mappingId.trim()) return false;
  if (typeof rec.hskId !== 'string' || !rec.hskId.trim()) return false;
  if (typeof rec.jlptId !== 'string') return false;
  if (!rec.card || typeof rec.card !== 'object') return false;
  const dueMs = new Date(rec.card.due).getTime();
  if (!Number.isFinite(dueMs)) return false;
  const st = rec.card.state;
  if (st !== 0 && st !== 1 && st !== 2 && st !== 3) return false;
  return (
    Number.isFinite(rec.card.stability) &&
    Number.isFinite(rec.card.difficulty) &&
    Number.isFinite(rec.card.reps) &&
    Number.isFinite(rec.card.lapses)
  );
}

export async function loadUserState(): Promise<{
  srsCards: SrsRecord[];
  customMappings: VocabMapping[];
  hiddenMappings: Set<string>;
  lessonProgress: LessonProgressRecord[];
}> {
  const db = await getDb();
  const [srsCards, customMappings, hiddenRows, lessonProgress] = await Promise.all([
    db.getAll('srsCards'),
    db.getAll('customMappings'),
    db.getAll('hiddenMappings'),
    db.getAll('lessonProgress'),
  ]);
  return {
    srsCards: srsCards
      .filter((r) => Boolean(r && r.mappingId && r.hskId && r.card && typeof r.card === 'object'))
      .map((r) => ({ ...r, card: hydrateCard(r.card) })),
    customMappings,
    hiddenMappings: new Set(hiddenRows.map((r) => r.id)),
    lessonProgress: lessonProgress.filter((p) => Boolean(p && typeof p.lessonId === 'string' && Number.isFinite(p.completedAt))),
  };
}

export async function putLessonProgress(record: LessonProgressRecord): Promise<void> {
  const db = await getDb();
  await db.put('lessonProgress', record);
}

export async function putLessonProgressBatch(records: LessonProgressRecord[]): Promise<void> {
  if (records.length === 0) return;
  const db = await getDb();
  const tx = db.transaction('lessonProgress', 'readwrite');
  await Promise.all([...records.map((r) => tx.store.put(r)), tx.done]);
}

export async function clearLessonProgress(): Promise<void> {
  const db = await getDb();
  await db.clear('lessonProgress');
}

export async function putSrsCard(record: SrsRecord): Promise<void> {
  const db = await getDb();
  await db.put('srsCards', record);
}

export async function putSrsCardsBatch(records: SrsRecord[]): Promise<void> {
  if (records.length === 0) return;
  const db = await getDb();
  const tx = db.transaction('srsCards', 'readwrite');
  await Promise.all([...records.map((r) => tx.store.put(r)), tx.done]);
}

export async function deleteSrsCard(mappingId: string): Promise<void> {
  const db = await getDb();
  await db.delete('srsCards', mappingId);
}

export async function exportBackup(): Promise<BackupPayload> {
  const state = await loadUserState();
  return {
    schema: 'hankan-backup-v1',
    exportedAt: new Date().toISOString(),
    srsCards: state.srsCards,
    customMappings: state.customMappings,
    hiddenMappings: [...state.hiddenMappings],
    lessonProgress: state.lessonProgress,
  };
}

export async function importBackup(
  raw: unknown,
): Promise<{ srsCount: number; customCount: number; lessonCount: number }> {
  if (!raw || typeof raw !== 'object') throw new Error('File backup không hợp lệ.');
  const payload = raw as Partial<BackupPayload>;
  if (payload.schema !== 'hankan-backup-v1') {
    throw new Error('Sai định dạng backup (cần schema hankan-backup-v1).');
  }
  if (!Array.isArray(payload.srsCards) || !Array.isArray(payload.customMappings)) {
    throw new Error('Thiếu dữ liệu srsCards hoặc customMappings.');
  }

  const validSrs: SrsRecord[] = payload.srsCards
    .filter(isValidSrsRecord)
    .map((r) => ({
      ...r,
      createdAt: safeFinite(r.createdAt, Date.now()),
      updatedAt: safeFinite(r.updatedAt, Date.now()),
      card: hydrateCard(r.card),
    }));

  const validCustom: VocabMapping[] = payload.customMappings.filter(
    (m): m is VocabMapping =>
      Boolean(m && typeof m.id === 'string' && m.id.trim() && typeof m.hskId === 'string' && typeof m.jlptId === 'string' && typeof m.kind === 'string'),
  );
  const validHidden = Array.isArray(payload.hiddenMappings)
    ? payload.hiddenMappings.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
    : [];
  const validProgress: LessonProgressRecord[] = Array.isArray(payload.lessonProgress)
    ? payload.lessonProgress.filter(
        (p): p is LessonProgressRecord =>
          Boolean(p && typeof p.lessonId === 'string' && p.lessonId.trim() && typeof p.completedAt === 'number' && Number.isFinite(p.completedAt)),
      )
    : [];

  if (
    (payload.srsCards.length > 0 && validSrs.length === 0) ||
    (payload.customMappings.length > 0 && validCustom.length === 0)
  ) {
    throw new Error('File backup bị hỏng hoặc không có bản ghi hợp lệ — đã hủy để bảo vệ dữ liệu hiện tại.');
  }

  const db = await getDb();
  const tx = db.transaction(['srsCards', 'customMappings', 'hiddenMappings', 'lessonProgress'], 'readwrite');
  await Promise.all([
    tx.objectStore('srsCards').clear(),
    tx.objectStore('customMappings').clear(),
    tx.objectStore('hiddenMappings').clear(),
    tx.objectStore('lessonProgress').clear(),
  ]);
  await Promise.all([
    ...validSrs.map((r) => tx.objectStore('srsCards').put(r)),
    ...validCustom.map((m) => tx.objectStore('customMappings').put(m)),
    ...validHidden.map((id) => tx.objectStore('hiddenMappings').put({ id })),
    ...validProgress.map((p) => tx.objectStore('lessonProgress').put(p)),
    tx.done,
  ]);
  return { srsCount: validSrs.length, customCount: validCustom.length, lessonCount: validProgress.length };
}
