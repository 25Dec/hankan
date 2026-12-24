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
    });
  }
  return dbPromise;
}

function hydrateCard(card: Card): Card {
  return {
    ...card,
    due: new Date(card.due),
    ...(card.last_review ? { last_review: new Date(card.last_review) } : {}),
  };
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
    srsCards: srsCards.map((r) => ({ ...r, card: hydrateCard(r.card) })),
    customMappings,
    hiddenMappings: new Set(hiddenRows.map((r) => r.id)),
    lessonProgress,
  };
}

export async function putLessonProgress(record: LessonProgressRecord): Promise<void> {
  const db = await getDb();
  await db.put('lessonProgress', record);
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

export async function putCustomMapping(mapping: VocabMapping): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(['customMappings', 'hiddenMappings'], 'readwrite');
  await Promise.all([
    tx.objectStore('customMappings').put(mapping),
    tx.objectStore('hiddenMappings').delete(mapping.id),
    tx.done,
  ]);
}

export async function deleteOrHideMapping(id: string, isAuto: boolean): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(['customMappings', 'hiddenMappings'], 'readwrite');
  await tx.objectStore('customMappings').delete(id);
  if (isAuto) {
    await tx.objectStore('hiddenMappings').put({ id });
  }
  await tx.done;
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
    .filter(
      (r): r is SrsRecord =>
        Boolean(r && typeof r.mappingId === 'string' && typeof r.hskId === 'string' && typeof r.jlptId === 'string' && r.card && r.card.due),
    )
    .map((r) => ({ ...r, card: hydrateCard(r.card) }));

  const validCustom: VocabMapping[] = payload.customMappings.filter(
    (m): m is VocabMapping =>
      Boolean(m && typeof m.id === 'string' && typeof m.hskId === 'string' && typeof m.jlptId === 'string' && typeof m.kind === 'string'),
  );
  const validHidden = Array.isArray(payload.hiddenMappings)
    ? payload.hiddenMappings.filter((id): id is string => typeof id === 'string')
    : [];
  const validProgress: LessonProgressRecord[] = Array.isArray(payload.lessonProgress)
    ? payload.lessonProgress.filter(
        (p): p is LessonProgressRecord =>
          Boolean(p && typeof p.lessonId === 'string' && typeof p.completedAt === 'number'),
      )
    : [];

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
