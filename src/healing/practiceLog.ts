/**
 * What the visitor keeps on the healing pages, on this device only. Pure: unit tested.
 * - a day record: which healing-culture items (and exercises) were done that day;
 * - the healing log: who or what, a 1-10 score before and after, and notes.
 */

import { booleanRecord, isRecord } from '../core/guards';
import { localDateKey } from '../core/format';

export const dayStorageKey = (date: Date): string => `h:day:${localDateKey(date)}`;

/** A day's ticks (unknown or junk values are dropped). */
export const parseDay = booleanRecord;

/** The `n` local dates ending today, oldest first. */
export function lastDays(today: Date, n: number): Date[] {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    d.setDate(d.getDate() - (n - 1 - i));
    return d;
  });
}

/** The seven local dates ending today, oldest first. */
export const lastSevenDays = (today: Date): Date[] => lastDays(today, 7);

/** How many things were ticked on a day. */
export const doneCount = (day: Record<string, boolean>): number => Object.values(day).filter(Boolean).length;

/** The garden plant for a day with `n` ticks: nothing, a seed, a sprout, a plant, a flower. */
export function sproutFor(n: number): 'none' | 'seed' | 'sprout' | 'plant' | 'flower' {
  if (n <= 0) return 'none';
  if (n === 1) return 'seed';
  if (n <= 3) return 'sprout';
  if (n <= 5) return 'plant';
  return 'flower';
}

/** Which rooms the visitor has opened (for the glowing doors). */
export const VISITS_KEY = 'h:visits';
export const parseVisits = booleanRecord;

/** "My session": an ordered list of exercise ids, kept only if they still exist (max 12, no repeats). */
export const SESSION_KEY = 'h:session';
export const MAX_SESSION = 12;
export function parseSession(raw: unknown, known: readonly string[]): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const x of raw) if (typeof x === 'string' && known.includes(x) && !out.includes(x)) out.push(x);
  return out.slice(0, MAX_SESSION);
}
export function toggleInSession(list: string[], id: string): string[] {
  if (list.includes(id)) return list.filter((x) => x !== id);
  return list.length >= MAX_SESSION ? list : [...list, id];
}
/** Move an item one place earlier (-1) or later (+1); out-of-range moves change nothing. */
export function moveInSession(list: string[], id: string, by: -1 | 1): string[] {
  const i = list.indexOf(id);
  const j = i + by;
  if (i < 0 || j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j] as string, next[i] as string];
  return next;
}

export const anyDone = (day: Record<string, boolean>): boolean => Object.values(day).some(Boolean);

export const LOG_KINDS = ['self', 'injury', 'oppression', 'unsure'] as const;
export type LogKind = (typeof LOG_KINDS)[number];

export interface HealEntry {
  id: string;
  at: string;
  who: string;
  kind: LogKind;
  before: number;
  after: number;
  what: string;
}

export const MAX_LOG = 300;
const MAX_TEXT = 3000;

const score = (x: unknown): number | null => (typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= 10 ? x : null);
const str = (x: unknown, max: number): string | null => (typeof x === 'string' ? x.slice(0, max) : null);

function entryOf(raw: unknown): HealEntry | null {
  if (!isRecord(raw)) return null;
  const id = str(raw.id, 64);
  const at = str(raw.at, 40);
  const who = str(raw.who, 200);
  const what = str(raw.what, MAX_TEXT);
  const before = score(raw.before);
  const after = score(raw.after);
  const kind = (LOG_KINDS as readonly unknown[]).includes(raw.kind) ? (raw.kind as LogKind) : null;
  if (!id || !at || Number.isNaN(Date.parse(at)) || who === null || what === null || before === null || after === null || !kind) return null;
  return { id, at, who, kind, before, after, what };
}

/** Whatever is stored becomes a clean list, newest first. */
export function parseHealLog(raw: unknown): HealEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: HealEntry[] = [];
  for (const r of raw) {
    const e = entryOf(r);
    if (e) out.push(e);
  }
  return out.sort((a, b) => b.at.localeCompare(a.at)).slice(0, MAX_LOG);
}

export function addHealEntry(log: HealEntry[], e: Omit<HealEntry, 'id' | 'at'>, now: Date, id: string): HealEntry[] {
  const entry: HealEntry = {
    id,
    at: now.toISOString(),
    who: e.who.slice(0, 200),
    kind: e.kind,
    before: Math.min(10, Math.max(0, Math.round(e.before))),
    after: Math.min(10, Math.max(0, Math.round(e.after))),
    what: e.what.slice(0, MAX_TEXT),
  };
  return [entry, ...log].slice(0, MAX_LOG);
}

export const removeHealEntry = (log: HealEntry[], id: string): HealEntry[] => log.filter((e) => e.id !== id);
