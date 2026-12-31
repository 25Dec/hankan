import { Capacitor, registerPlugin } from '@capacitor/core';
import type { CurriculumDataset, HskWord, JlptWord, SlideDialogueLine, VocabMapping } from '@/types/vocab';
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

const GLOBAL_BRIDGE_KEY = '__hankanWidgetBridge';

function getWidgetBridge(): HankanWidgetPluginInterface {
  const g = globalThis as Record<string, unknown>;
  if (!g[GLOBAL_BRIDGE_KEY]) {
    g[GLOBAL_BRIDGE_KEY] = registerPlugin<HankanWidgetPluginInterface>('HankanWidgetBridge');
  }
  return g[GLOBAL_BRIDGE_KEY] as HankanWidgetPluginInterface;
}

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

function collectDialogueLines(curriculum?: CurriculumDataset | null): SlideDialogueLine[] {
  if (!curriculum) return [];
  const out: SlideDialogueLine[] = [];
  for (const stage of curriculum.stages) {
    for (const lesson of stage.lessons) {
      for (const dlg of lesson.slideDialogues ?? []) {
        for (const line of dlg.lines ?? []) {
          if (line.zh && line.zh.length <= 32) out.push(line);
        }
      }
    }
  }
  return out;
}

function resolveContextExample(h: HskWord, dialogueLines: SlideDialogueLine[]): string | undefined {
  if (h.example?.trim()) return h.example.trim();
  if (!h.w || dialogueLines.length === 0) return undefined;
  const hit = dialogueLines.find((line) => line.zh.includes(h.w));
  if (!hit) return undefined;
  const gloss = hit.vi?.trim() || hit.en?.trim() || '';
  const second = [hit.p?.trim(), gloss].filter(Boolean).join(' — ');
  return second ? `${hit.zh}\n${second}` : hit.zh;
}

export function buildWidgetQueue(
  hskMap: Map<string, HskWord>,
  jlptMap: Map<string, JlptWord>,
  mappingMap: Map<string, VocabMapping>,
  effectiveMappings: VocabMapping[],
  srsCards: SrsRecord[],
  settings: WidgetSettings,
  now = new Date(),
  curriculum?: CurriculumDataset | null,
): { cards: WidgetCardPayload[]; dueCount: number } {
  const cards: WidgetCardPayload[] = [];
  const seen = new Set<string>();
  const dialogueLines = collectDialogueLines(curriculum);

  const pushSrsRecord = (rec: SrsRecord, dueFlag: boolean) => {
    const h = hskMap.get(rec.hskId);
    if (!h || seen.has(rec.mappingId)) return;
    const j = rec.jlptId ? jlptMap.get(rec.jlptId) : undefined;
    const m = mappingMap.get(rec.mappingId);
    const example = resolveContextExample(h, dialogueLines);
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
      ...(example ? { example } : {}),
      kind: m?.kind ?? 'unmapped',
      ...(m?.note ? { note: m.note } : {}),
      hskLevel: h.level,
      jlptLevel: j ? `JLPT ${j.level}` : 'HSK',
      isDue: dueFlag,
    });
  };

  // 1. Prioritize due SRS cards sorted by earliest due timestamp
  const dueSrs = srsCards
    .filter((c) => isDue(c, now))
    .sort((a, b) => new Date(a.card.due).getTime() - new Date(b.card.due).getTime());

  for (const rec of dueSrs) {
    if (cards.length >= 25) break;
    pushSrsRecord(rec, true);
  }

  // 2. Wagotabi i+1 immersion: fill remaining slots with other studied SRS cards (soonest due first)
  const studiedSrs = srsCards
    .filter((c) => !isDue(c, now))
    .sort((a, b) => new Date(a.card.due).getTime() - new Date(b.card.due).getTime());

  for (const rec of studiedSrs) {
    if (cards.length >= 40) break;
    pushSrsRecord(rec, false);
  }

  // 3. Fallback to beginner pairs ONLY for new users (< 5 SRS cards), preferring items with real context
  if (cards.length < 5) {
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

    const fallbackCandidates: Array<{ m: VocabMapping; h: HskWord; j: JlptWord; example?: string }> = [];
    for (const m of effectiveMappings) {
      if (seen.has(m.id)) continue;
      const h = hskMap.get(m.hskId);
      const j = jlptMap.get(m.jlptId);
      if (!h || !j) continue;
      if (targetLevel && j.level !== targetLevel) continue;
      const example = resolveContextExample(h, dialogueLines);
      fallbackCandidates.push({ m, h, j, example });
      if (fallbackCandidates.length >= 60) break;
    }

    fallbackCandidates.sort((a, b) => Number(Boolean(b.example)) - Number(Boolean(a.example)));

    for (const item of fallbackCandidates) {
      if (cards.length >= 20) break;
      seen.add(item.m.id);
      cards.push({
        mappingId: item.m.id,
        hskId: item.h.id,
        jlptId: item.j.id,
        zh: item.h.w,
        p: item.h.p,
        ja: item.j.w,
        r: item.j.r,
        m: item.h.m,
        ...(item.h.mEn ? { mEn: item.h.mEn } : {}),
        ...(item.example ? { example: item.example } : {}),
        kind: item.m.kind,
        ...(item.m.note ? { note: item.m.note } : {}),
        hskLevel: item.h.level,
        jlptLevel: `JLPT ${item.j.level}`,
        isDue: false,
      });
    }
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
    await getWidgetBridge().syncQueue({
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
    const res = await getWidgetBridge().consumePendingGrades();
    const parsed = JSON.parse(res.gradesJson || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (g): g is PendingWidgetGrade =>
          Boolean(
            g &&
              typeof g === 'object' &&
              typeof (g as PendingWidgetGrade).mappingId === 'string' &&
              (g as PendingWidgetGrade).mappingId.trim() &&
              typeof (g as PendingWidgetGrade).hskId === 'string' &&
              (g as PendingWidgetGrade).hskId.trim(),
          ),
      )
      .map((g) => ({
        mappingId: g.mappingId.trim(),
        hskId: g.hskId.trim(),
        jlptId: typeof g.jlptId === 'string' ? g.jlptId.trim() : '',
        gradedAt: typeof g.gradedAt === 'number' && Number.isFinite(g.gradedAt) ? g.gradedAt : Date.now(),
      }));
  } catch {
    return [];
  }
}

export async function consumePendingOpenWordFromNative(): Promise<string> {
  if (!isAndroidNativeApp()) return '';
  try {
    const res = await getWidgetBridge().consumePendingOpenWord();
    return typeof res.word === 'string' ? res.word.trim() : '';
  } catch {
    return '';
  }
}

export async function requestLockscreenNotificationPermission(): Promise<boolean> {
  if (!isAndroidNativeApp()) return false;
  try {
    const res = await getWidgetBridge().requestNotificationPermission();
    return Boolean(res.granted);
  } catch {
    return false;
  }
}

export async function showLockscreenStudyNow(): Promise<void> {
  if (!isAndroidNativeApp()) return;
  try {
    await getWidgetBridge().showLockscreenNow();
  } catch {
    // Ignore
  }
}
