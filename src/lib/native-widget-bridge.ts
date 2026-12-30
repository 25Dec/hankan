import { Capacitor, registerPlugin } from '@capacitor/core';
import type { HskWord, JlptWord, VocabMapping } from '@/types/vocab';
import type { SrsRecord } from '@/lib/db';
import { isDue } from '@/lib/srs';

export interface WidgetCardPayload {
  mappingId: string;
  hskId: string;
  jlptId: string;
  zh: string;
  p: string;
  ja: string;
  r: string;
  m: string;
  mEn?: string;
  example?: string;
  kind: string;
  note?: string;
  hskLevel: string;
  jlptLevel: string;
  isDue: boolean;
}

export interface WidgetSettings {
  lockscreenEnabled: boolean;
  remindOnScreenOn: boolean;
  intervalMinutes: 30 | 60 | 120;
  quietHoursEnabled: boolean;
  hideMeaningByDefault: boolean;
  fallbackScope: 'all' | 'n5' | 'n4' | 'n3' | 'n2';
}

export interface PendingWidgetGrade {
  mappingId: string;
  hskId: string;
  jlptId: string;
  gradedAt: number;
}

interface HankanWidgetPluginInterface {
  syncQueue(options: { cardsJson: string; dueCount: number; settingsJson: string }): Promise<void>;
  consumePendingGrades(): Promise<{ gradesJson: string }>;
  consumePendingOpenWord(): Promise<{ word: string }>;
  requestNotificationPermission(): Promise<{ granted: boolean }>;
  showLockscreenNow(): Promise<void>;
}

const HankanWidgetBridge = registerPlugin<HankanWidgetPluginInterface>('HankanWidgetBridge');

const WIDGET_SETTINGS_KEY = 'hankan_widget_settings';

export const DEFAULT_WIDGET_SETTINGS: WidgetSettings = {
  lockscreenEnabled: false,
  remindOnScreenOn: false,
  intervalMinutes: 60,
  quietHoursEnabled: true,
  hideMeaningByDefault: true,
  fallbackScope: 'all',
};

export function isAndroidNativeApp(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export function loadWidgetSettings(): WidgetSettings {
  if (typeof window === 'undefined') return DEFAULT_WIDGET_SETTINGS;
  try {
    const raw = window.localStorage.getItem(WIDGET_SETTINGS_KEY);
    if (!raw) return DEFAULT_WIDGET_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<WidgetSettings>;
    return {
      lockscreenEnabled: Boolean(parsed.lockscreenEnabled),
      remindOnScreenOn: Boolean(parsed.remindOnScreenOn),
      intervalMinutes:
        parsed.intervalMinutes === 30 || parsed.intervalMinutes === 60 || parsed.intervalMinutes === 120
          ? parsed.intervalMinutes
          : 60,
      quietHoursEnabled: parsed.quietHoursEnabled ?? true,
      hideMeaningByDefault: parsed.hideMeaningByDefault ?? true,
      fallbackScope:
        parsed.fallbackScope === 'n5' ||
        parsed.fallbackScope === 'n4' ||
        parsed.fallbackScope === 'n3' ||
        parsed.fallbackScope === 'n2' ||
        parsed.fallbackScope === 'all'
          ? parsed.fallbackScope
          : 'all',
    };
  } catch {
    return DEFAULT_WIDGET_SETTINGS;
  }
}

export function saveWidgetSettings(settings: WidgetSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WIDGET_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function buildWidgetQueue(
  hskMap: Map<string, HskWord>,
  jlptMap: Map<string, JlptWord>,
  mappingMap: Map<string, VocabMapping>,
  effectiveMappings: VocabMapping[],
  srsCards: SrsRecord[],
  settings: WidgetSettings,
  now = new Date(),
): { cards: WidgetCardPayload[]; dueCount: number } {
  const cards: WidgetCardPayload[] = [];
  const seen = new Set<string>();

  // 1. Prioritize due SRS cards sorted by earliest due timestamp
  const dueSrs = srsCards
    .filter((c) => isDue(c, now))
    .sort((a, b) => a.card.due.getTime() - b.card.due.getTime());

  for (const rec of dueSrs) {
    if (cards.length >= 25) break;
    const h = hskMap.get(rec.hskId);
    if (!h) continue;
    const j = rec.jlptId ? jlptMap.get(rec.jlptId) : undefined;
    const m = mappingMap.get(rec.mappingId);
    seen.add(rec.mappingId);
    cards.push({
      mappingId: rec.mappingId,
      hskId: h.id,
      jlptId: j?.id ?? '',
      zh: h.w,
      p: h.p,
      ja: j?.w ?? '',
      r: j?.r ?? '',
      m: h.m,
      ...(h.mEn ? { mEn: h.mEn } : {}),
      ...(h.example ? { example: h.example } : {}),
      kind: m?.kind ?? 'unmapped',
      ...(m?.note ? { note: m.note } : {}),
      hskLevel: h.level,
      jlptLevel: j ? `JLPT ${j.level}` : 'HSK',
      isDue: true,
    });
  }

  // 2. Fill remaining slots (up to 40 total) with fallback pairs matching chosen JLPT scope
  const targetLevel =
    settings.fallbackScope === 'n5'
      ? 'N5'
      : settings.fallbackScope === 'n4'
        ? 'N4'
        : settings.fallbackScope === 'n3'
          ? 'N3'
          : settings.fallbackScope === 'n2'
            ? 'N2'
            : null;

  for (const m of effectiveMappings) {
    if (cards.length >= 40) break;
    if (seen.has(m.id)) continue;
    const h = hskMap.get(m.hskId);
    const j = jlptMap.get(m.jlptId);
    if (!h || !j) continue;
    if (targetLevel && j.level !== targetLevel) continue;
    seen.add(m.id);
    cards.push({
      mappingId: m.id,
      hskId: h.id,
      jlptId: j.id,
      zh: h.w,
      p: h.p,
      ja: j.w,
      r: j.r,
      m: h.m,
      ...(h.mEn ? { mEn: h.mEn } : {}),
      ...(h.example ? { example: h.example } : {}),
      kind: m.kind,
      ...(m.note ? { note: m.note } : {}),
      hskLevel: h.level,
      jlptLevel: `JLPT ${j.level}`,
      isDue: false,
    });
  }

  return { cards, dueCount: dueSrs.length };
}

export async function syncWidgetQueueToNative(
  cards: WidgetCardPayload[],
  dueCount: number,
  settings: WidgetSettings,
): Promise<void> {
  if (!isAndroidNativeApp()) return;
  try {
    await HankanWidgetBridge.syncQueue({
      cardsJson: JSON.stringify(cards),
      dueCount,
      settingsJson: JSON.stringify(settings),
    });
  } catch {
    // Graceful no-op if native plugin unavailable
  }
}

export async function consumePendingWidgetGradesFromNative(): Promise<PendingWidgetGrade[]> {
  if (!isAndroidNativeApp()) return [];
  try {
    const res = await HankanWidgetBridge.consumePendingGrades();
    const parsed = JSON.parse(res.gradesJson || '[]');
    return Array.isArray(parsed) ? (parsed as PendingWidgetGrade[]) : [];
  } catch {
    return [];
  }
}

export async function consumePendingOpenWordFromNative(): Promise<string> {
  if (!isAndroidNativeApp()) return '';
  try {
    const res = await HankanWidgetBridge.consumePendingOpenWord();
    return typeof res.word === 'string' ? res.word.trim() : '';
  } catch {
    return '';
  }
}

export async function requestLockscreenNotificationPermission(): Promise<boolean> {
  if (!isAndroidNativeApp()) return false;
  try {
    const res = await HankanWidgetBridge.requestNotificationPermission();
    return Boolean(res.granted);
  } catch {
    return false;
  }
}

export async function showLockscreenStudyNow(): Promise<void> {
  if (!isAndroidNativeApp()) return;
  try {
    await HankanWidgetBridge.showLockscreenNow();
  } catch {
    // Ignore
  }
}
