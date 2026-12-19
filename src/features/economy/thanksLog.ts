/**
 * The thank-you log on the Economy of El page, kept only on this device. Pure: unit tested.
 * Each entry: what was thanked for, when, and (once marked) when it showed up.
 */

import { isRecord } from '../../core/guards';

export interface ThanksEntry {
  id: string;
  text: string;
  at: string;
  came?: string;
}

export const THANKS_KEY = 'econ:thanks';
export const MAX_THANKS = 200;
const MAX_TEXT = 200;

function entryOf(raw: unknown): ThanksEntry | null {
  if (!isRecord(raw)) return null;
  const { id, text, at, came } = raw;
  if (typeof id !== 'string' || !id || id.length > 64) return null;
  if (typeof text !== 'string' || !text.trim()) return null;
  if (typeof at !== 'string' || Number.isNaN(Date.parse(at))) return null;
  const e: ThanksEntry = { id, text: text.slice(0, MAX_TEXT), at };
  if (typeof came === 'string' && !Number.isNaN(Date.parse(came))) e.came = came;
  return e;
}

/** Whatever is stored becomes a clean list, newest first. */
export function parseThanks(raw: unknown): ThanksEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: ThanksEntry[] = [];
  for (const r of raw) {
    const e = entryOf(r);
    if (e) out.push(e);
  }
  return out.sort((a, b) => b.at.localeCompare(a.at)).slice(0, MAX_THANKS);
}

/** Add things thanked for today (blank and repeated lines are skipped). */
export function addThanks(log: ThanksEntry[], texts: string[], now: Date, makeId: () => string): ThanksEntry[] {
  const at = now.toISOString();
  const seen = new Set<string>();
  const fresh: ThanksEntry[] = [];
  for (const t of texts) {
    const text = t.trim().slice(0, MAX_TEXT);
    const k = text.toLowerCase();
    if (!text || seen.has(k)) continue;
    seen.add(k);
    fresh.push({ id: makeId(), text, at });
  }
  return [...fresh, ...log].slice(0, MAX_THANKS);
}

/** Mark an entry as showed up (or clear the mark). */
export function markCame(log: ThanksEntry[], id: string, now: Date | null): ThanksEntry[] {
  return log.map((e) => {
    if (e.id !== id) return e;
    if (!now) return { id: e.id, text: e.text, at: e.at };
    return { ...e, came: now.toISOString() };
  });
}

export const removeThanks = (log: ThanksEntry[], id: string): ThanksEntry[] => log.filter((e) => e.id !== id);

export const cameCount = (log: ThanksEntry[]): number => log.filter((e) => e.came).length;

/** Add a line to today's walk list unless it's blank or already there. */
export function addLine(list: string[], line: string, max = 12): string[] {
  const t = line.trim().slice(0, MAX_TEXT);
  if (!t || list.some((x) => x.toLowerCase() === t.toLowerCase()) || list.length >= max) return list;
  return [...list, t];
}
