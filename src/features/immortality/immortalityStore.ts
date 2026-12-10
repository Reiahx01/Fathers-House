/** Saved immortality-page choices, kept on this device only. Pure: unit tested. */

import { isRecord } from '../../core/guards';

export interface Fear {
  id: string;
  text: string;
  love: boolean;
}

export const MAX_FEARS = 40;
export const MAX_FEAR_TEXT = 200;

export function parseFears(raw: unknown): Fear[] {
  if (!Array.isArray(raw)) return [];
  const out: Fear[] = [];
  const seen = new Set<string>();
  for (const r of raw) {
    if (!isRecord(r) || typeof r.id !== 'string' || seen.has(r.id) || typeof r.text !== 'string' || !r.text.trim()) continue;
    seen.add(r.id);
    out.push({ id: r.id, text: r.text.trim().slice(0, MAX_FEAR_TEXT), love: r.love === true });
  }
  return out.slice(0, MAX_FEARS);
}

/** Add a fear unless it's blank, already listed, or the list is full. */
export function addFear(list: Fear[], text: string, id: string): Fear[] {
  const t = text.trim().slice(0, MAX_FEAR_TEXT);
  if (!t || list.length >= MAX_FEARS || list.some((f) => f.text.toLowerCase() === t.toLowerCase())) return list;
  return [...list, { id, text: t, love: false }];
}

export const setLove = (list: Fear[], id: string, love: boolean): Fear[] => list.map((f) => (f.id === id ? { ...f, love } : f));
export const removeFear = (list: Fear[], id: string): Fear[] => list.filter((f) => f.id !== id);
export const lovedCount = (list: Fear[]): number => list.filter((f) => f.love).length;

/** A chosen court id, if it's one of the known ones. */
export function parseCourt(raw: unknown, ids: readonly string[]): string {
  return typeof raw === 'string' && ids.includes(raw) ? raw : '';
}
