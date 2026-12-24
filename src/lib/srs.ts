import { createEmptyCard, fsrs, Rating, State, type Grade, type RecordLog } from 'ts-fsrs';
import type { HskWord, JlptWord, VocabMapping } from '../types/vocab';
import type { SrsRecord } from './db';

const scheduler = fsrs();

export const REVIEW_GRADES: Array<{ grade: Grade; key: string; label: string; tone: string }> = [
  { grade: Rating.Again, key: '1', label: 'Quên', tone: 'rose' },
  { grade: Rating.Hard, key: '2', label: 'Khó', tone: 'amber' },
  { grade: Rating.Good, key: '3', label: 'Tốt', tone: 'emerald' },
  { grade: Rating.Easy, key: '4', label: 'Dễ', tone: 'sky' },
];

export function unmappedSrsId(hskId: string): string {
  return `u:${hskId}`;
}

export function createSrsRecord(
  mapping: Pick<VocabMapping, 'id' | 'hskId' | 'jlptId'>,
  now = new Date(),
): SrsRecord {
  const ts = now.getTime();
  return {
    mappingId: mapping.id,
    hskId: mapping.hskId,
    jlptId: mapping.jlptId,
    card: createEmptyCard(now),
    createdAt: ts,
    updatedAt: ts,
  };
}

export function previewGrades(record: SrsRecord, now = new Date()): RecordLog {
  return scheduler.repeat(record.card, now);
}

export function applyGrade(record: SrsRecord, grade: Grade, now = new Date()): SrsRecord {
  const log = scheduler.repeat(record.card, now);
  return {
    ...record,
    card: log[grade].card,
    updatedAt: now.getTime(),
  };
}

export function isDue(record: SrsRecord, now = new Date()): boolean {
  return new Date(record.card.due).getTime() <= now.getTime();
}

export function isMastered(record: SrsRecord): boolean {
  return record.card.state === State.Review && record.card.stability >= 7;
}

export function getLocalDateKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatInterval(due: Date, now = new Date()): string {
  const diffMin = Math.max(1, Math.round((due.getTime() - now.getTime()) / 60_000));
  if (diffMin < 60) return `${diffMin} phút`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr} giờ`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay < 30) return `${diffDay} ngày`;
  if (diffDay < 365) return `${Math.round(diffDay / 30)} tháng`;
  return `${(diffDay / 365).toFixed(1)} năm`;
}

function escapeTsvCell(v: string | undefined): string {
  return (v ?? '').replace(/[\t\r\n]+/g, ' ').trim();
}

export function buildAnkiTsv(
  records: SrsRecord[],
  hskMap: Map<string, HskWord>,
  jlptMap: Map<string, JlptWord>,
  mappingMap: Map<string, VocabMapping>,
): string {
  const lines = [
    '#separator:tab',
    '#html:false',
    '#columns:HSK\tTraditional\tPinyin\tHanViet_ZH\tMeaning_ZH\tJLPT\tReading\tHanViet_JA\tMeaning_JA\tKind\tTags',
  ];
  for (const r of records) {
    const h = hskMap.get(r.hskId);
    if (!h) continue;
    const isUnmapped = r.jlptId === '';
    const j = isUnmapped ? undefined : jlptMap.get(r.jlptId);
    if (!isUnmapped && !j) continue;

    const m = mappingMap.get(r.mappingId);
    const kind = isUnmapped ? 'unmapped' : (m?.kind ?? 'custom');
    const tags = [h.level.replace(/\s+/g, '_'), j ? j.level : 'unmapped', kind].join(' ');
    lines.push(
      [
        h.w,
        h.trad ?? '',
        h.p,
        h.hv,
        h.m,
        j?.w ?? '',
        j?.r ?? '',
        j?.hv ?? '',
        j?.m ?? '',
        kind,
        tags,
      ]
        .map(escapeTsvCell)
        .join('\t'),
    );
  }
  return lines.join('\n');
}
