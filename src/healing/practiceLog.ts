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

/** The seven local dates ending today, oldest first. */
export function lastSevenDays(today: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    d.setDate(d.getDate() - (6 - i));
    return d;
  });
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
