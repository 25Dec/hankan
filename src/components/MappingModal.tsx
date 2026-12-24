'use client';

import { useEffect, useMemo, useState } from 'react';
import type { HskWord, JlptWord, MappingKind, VocabMapping } from '@/types/vocab';
import { matchesTokens, normalizeQueryTokens, type SearchIndex } from '@/lib/search';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export interface MappingModalProps {
  open: boolean;
  onClose: () => void;
  index: SearchIndex;
  hskList: HskWord[];
  jlptList: JlptWord[];
  initialHskId?: string;
  initialJlptId?: string;
  editingMapping?: VocabMapping | null;
  onSave: (mapping: VocabMapping, alsoAddToSrs: boolean) => Promise<void>;
  onDelete?: (mappingId: string) => Promise<void>;
}

export function MappingModal({
  open,
  onClose,
  index,
  hskList,
  jlptList,
  initialHskId,
  initialJlptId,
  editingMapping,
  onSave,
  onDelete,
}: MappingModalProps) {
  const [hskId, setHskId] = useState('');
  const [jlptId, setJlptId] = useState('');
  const [hskQuery, setHskQuery] = useState('');
  const [jlptQuery, setJlptQuery] = useState('');
  const [kind, setKind] = useState<MappingKind>('custom');
  const [addToSrs, setAddToSrs] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setHskId(editingMapping?.hskId ?? initialHskId ?? '');
      setJlptId(editingMapping?.jlptId ?? initialJlptId ?? '');
      setHskQuery('');
      setJlptQuery('');
      setKind(editingMapping?.kind ?? 'custom');
      setAddToSrs(!editingMapping);
    }
  }, [open, editingMapping, initialHskId, initialJlptId]);

  const hskHits = useMemo(() => {
    const tokens = normalizeQueryTokens(hskQuery);
    if (tokens.length === 0) return hskList.slice(0, 8);
    const out: HskWord[] = [];
    for (const h of hskList) {
      if (matchesTokens(index.hskSearch.get(h.id) ?? '', tokens)) {
        out.push(h);
        if (out.length >= 12) break;
      }
    }
    return out;
  }, [hskQuery, hskList, index]);

  const jlptHits = useMemo(() => {
    const tokens = normalizeQueryTokens(jlptQuery);
    if (tokens.length === 0) return jlptList.slice(0, 8);
    const out: JlptWord[] = [];
    for (const j of jlptList) {
      if (matchesTokens(index.jlptSearch.get(j.id) ?? '', tokens)) {
        out.push(j);
        if (out.length >= 12) break;
      }
    }
    return out;
  }, [jlptQuery, jlptList, index]);

  const selectedHsk = hskId ? index.hskMap.get(hskId) : undefined;
  const selectedJlpt = jlptId ? index.jlptMap.get(jlptId) : undefined;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedHsk || !selectedJlpt) return;
    setSaving(true);
    try {
      const mapping: VocabMapping = {
        id: `m:${selectedHsk.id}|${selectedJlpt.id}`,
        hskId: selectedHsk.id,
        jlptId: selectedJlpt.id,
        kind,
        reason: 'user',
        score: 1,
      };
      await onSave(mapping, addToSrs);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {editingMapping ? 'Chỉnh sửa cặp mapping' : 'Ghép cặp từ vựng HSK ↔ JLPT'}
          </DialogTitle>
          <DialogDescription>
            Chọn một từ HSK 1–6 và một từ JLPT N5–N4 để liên kết song song và lưu cục bộ.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {/* HSK picker */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Từ HSK (Coursera)
              </label>
              {selectedHsk ? (
                <div className="flex items-start justify-between rounded-xl border border-emerald-300 bg-emerald-50/70 p-3 dark:border-emerald-800 dark:bg-emerald-950/30">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-semibold">{selectedHsk.w}</span>
                      <span className="text-xs text-muted-foreground">{selectedHsk.p}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{selectedHsk.m}</p>
                  </div>
                  {!editingMapping && (
                    <Button type="button" size="sm" variant="link" onClick={() => setHskId('')}>
                      Đổi
                    </Button>
                  )}
                </div>
              ) : (
                <>
                  <Input
                    type="search"
                    autoFocus={!selectedHsk}
                    value={hskQuery}
                    onChange={(e) => setHskQuery(e.target.value)}
                    placeholder="Tìm HSK (Hán tự, pinyin, nghĩa)..."
                  />
                  <ul className="max-h-44 overflow-y-auto rounded-lg border border-border divide-y divide-border">
                    {hskHits.map((h) => (
                      <li key={h.id}>
                        <button
                          type="button"
                          onClick={() => setHskId(h.id)}
                          className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-accent"
                        >
                          <span className="font-medium">
                            {h.w} <span className="text-xs font-normal text-muted-foreground">{h.p}</span>
                          </span>
                          <span className="truncate text-xs text-muted-foreground max-w-[10rem]">{h.m}</span>
                        </button>
                      </li>
                    ))}
                    {hskHits.length === 0 && (
                      <li className="px-3 py-2 text-xs text-muted-foreground">Không thấy từ phù hợp</li>
                    )}
                  </ul>
                </>
              )}
            </div>

            {/* JLPT picker */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Từ JLPT
              </label>
              {selectedJlpt ? (
                <div className="flex items-start justify-between rounded-xl border border-sky-300 bg-sky-50/70 p-3 dark:border-sky-800 dark:bg-sky-950/30">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-semibold">{selectedJlpt.w}</span>
                      <span className="text-xs text-muted-foreground">{selectedJlpt.r}</span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{selectedJlpt.m}</p>
                  </div>
                  {!editingMapping && (
                    <Button type="button" size="sm" variant="link" onClick={() => setJlptId('')}>
                      Đổi
                    </Button>
                  )}
                </div>
              ) : (
                <>
                  <Input
                    type="search"
                    autoFocus={Boolean(selectedHsk) && !selectedJlpt}
                    value={jlptQuery}
                    onChange={(e) => setJlptQuery(e.target.value)}
                    placeholder="Tìm JLPT (Kanji, kana, romaji, nghĩa)..."
                  />
                  <ul className="max-h-44 overflow-y-auto rounded-lg border border-border divide-y divide-border">
                    {jlptHits.map((j) => (
                      <li key={j.id}>
                        <button
                          type="button"
                          onClick={() => setJlptId(j.id)}
                          className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-accent"
                        >
                          <span className="font-medium">
                            {j.w}{' '}
                            <span className="text-xs font-normal text-muted-foreground">
                              {j.r.split(' ')[0]}
                            </span>
                          </span>
                          <span className="truncate text-xs text-muted-foreground max-w-[10rem]">{j.m}</span>
                        </button>
                      </li>
                    ))}
                    {jlptHits.length === 0 && (
                      <li className="px-3 py-2 text-xs text-muted-foreground">Không thấy từ phù hợp</li>
                    )}
                  </ul>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">Loại quan hệ:</span>
              {([
                ['cognate', 'Đồng gốc'],
                ['false_friend', '⚠ False Friend'],
                ['semantic', 'Cùng nghĩa'],
                ['custom', 'Tùy chỉnh'],
              ] as Array<[MappingKind, string]>).map(([val, label]) => (
                <Button
                  key={val}
                  type="button"
                  size="sm"
                  variant={kind === val ? 'default' : 'secondary'}
                  className="rounded-full h-7 px-3"
                  onClick={() => setKind(val)}
                >
                  {label}
                </Button>
              ))}
            </div>

            {!editingMapping && (
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={addToSrs}
                  onChange={(e) => setAddToSrs(e.target.checked)}
                  className="rounded"
                />
                Thêm luôn vào SRS
              </label>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {editingMapping && onDelete ? (
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={async () => {
                  await onDelete(editingMapping.id);
                  onClose();
                }}
              >
                Ẩn / Xóa cặp này
              </Button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" onClick={onClose}>
                Hủy
              </Button>
              <Button type="submit" disabled={!selectedHsk || !selectedJlpt || saving}>
                {saving ? 'Đang lưu...' : 'Lưu cặp mapping'}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
