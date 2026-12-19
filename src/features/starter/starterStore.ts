/**
 * Starter Pack data kept only on this device: the triune log, the named filters, and whether
 * the page has been opened (for the home tile). Pure: unit tested.
 */

import { isRecord } from '../../core/guards';
import { localDateKey } from '../../core/format';

export const TRIUNE_KEY = 'starter:triune';
export const FILTERS_KEY = 'starter:filters';
export const VISITED_KEY = 'starter:visited';

export type Part = 'body' | 'soul' | 'spirit';
export const PARTS: readonly Part[] = ['body', 'soul', 'spirit'];

export interface TriuneEntry {
  id: string;
  /** Local calendar day, YYYY-MM-DD. */
  day: string;
  /** Parts noticed; empty means "nothing yet". */
  parts: Part[];
  note?: string;
}

export const MAX_ENTRIES = 300;
const MAX_NOTE = 300;
const MAX_FILTER = 120;
export const MAX_FILTERS = 12;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

const isPart = (x: unknown): x is Part => x === 'body' || x === 'soul' || x === 'spirit';

function entryOf(raw: unknown): TriuneEntry | null {
  if (!isRecord(raw)) return null;
  const { id, day, parts, note } = raw;
  if (typeof id !== 'string' || !id || id.length > 64) return null;
  if (typeof day !== 'string' || !DAY.test(day)) return null;
  if (!Array.isArray(parts)) return null;
  const clean = PARTS.filter((p) => parts.some((x: unknown) => isPart(x) && x === p));
  const e: TriuneEntry = { id, day, parts: clean };
  if (typeof note === 'string' && note.trim()) e.note = note.trim().slice(0, MAX_NOTE);
  return e;
}

/** Whatever is stored becomes a clean list, newest day first. */
export function parseTriune(raw: unknown): TriuneEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: TriuneEntry[] = [];
  for (const r of raw) {
    const e = entryOf(r);
    if (e) out.push(e);
  }
  return out.sort((a, b) => b.day.localeCompare(a.day)).slice(0, MAX_ENTRIES);
}

/** Add one session. "Nothing yet" is an empty parts list. */
export function addTriune(log: TriuneEntry[], parts: readonly string[], note: string, now: Date, makeId: () => string): TriuneEntry[] {
  const e: TriuneEntry = { id: makeId(), day: localDateKey(now), parts: PARTS.filter((p) => parts.includes(p)) };
  const n = note.trim().slice(0, MAX_NOTE);
  if (n) e.note = n;
  return [e, ...log].slice(0, MAX_ENTRIES);
}

export const removeTriune = (log: TriuneEntry[], id: string): TriuneEntry[] => log.filter((e) => e.id !== id);

export interface DayCell {
  day: string;
  /** Logged at all that day. */
  logged: boolean;
  parts: Record<Part, boolean>;
}

/** The last `n` days ending today, oldest first, with which parts were noticed on each. */
export function lastDays(log: readonly TriuneEntry[], now: Date, n = 14): DayCell[] {
  const cells: DayCell[] = [];
  for (let k = n - 1; k >= 0; k--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - k);
    const day = localDateKey(d);
    const that = log.filter((e) => e.day === day);
    cells.push({
      day,
      logged: that.length > 0,
      parts: { body: that.some((e) => e.parts.includes('body')), soul: that.some((e) => e.parts.includes('soul')), spirit: that.some((e) => e.parts.includes('spirit')) },
    });
  }
  return cells;
}

/** Named filters: a short list of unique, non-blank lines. */
export function parseFilters(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const r of raw) {
    if (typeof r !== 'string') continue;
    const t = r.trim().slice(0, MAX_FILTER);
    if (t && !out.some((x) => x.toLowerCase() === t.toLowerCase())) out.push(t);
    if (out.length >= MAX_FILTERS) break;
  }
  return out;
}

export function addFilter(list: readonly string[], line: string): string[] {
  const t = line.trim().slice(0, MAX_FILTER);
  if (!t || list.some((x) => x.toLowerCase() === t.toLowerCase()) || list.length >= MAX_FILTERS) return [...list];
  return [...list, t];
}

export const removeFilter = (list: readonly string[], line: string): string[] => list.filter((x) => x !== line);

/** How thick the web looks: number of threads drawn for a slider value 0–100. */
export const threadCount = (level: number, named: number): number => Math.round(Math.max(0, Math.min(100, level)) / 100 * 24) + named;

export const parseVisited = (raw: unknown): boolean => raw === true;
