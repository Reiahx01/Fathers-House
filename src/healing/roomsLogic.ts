/** Pure helpers for the Foundations, Body and Practice rooms. Unit tested. */

import { isRecord } from '../core/guards';
import { localDateKey } from '../core/format';
import type { HealEntry } from './practiceLog';

export const clampInt = (x: unknown, lo: number, hi: number, dflt: number): number =>
  typeof x === 'number' && Number.isFinite(x) ? Math.min(hi, Math.max(lo, Math.round(x))) : dflt;

/** Glasses of water on a day (0-30). No target: just a tally. */
export const waterKey = (d: Date): string => `h:water:${localDateKey(d)}`;
export const parseWater = (raw: unknown): number => clampInt(raw, 0, 30, 0);

/** A day's balance check-in: work, rest, diet, each 0-10 (5 when unset). */
export interface Balance {
  work: number;
  rest: number;
  diet: number;
}
export const BALANCE_KEYS = ['work', 'rest', 'diet'] as const;
export const balanceKey = (d: Date): string => `h:bal:${localDateKey(d)}`;
export function parseBalance(raw: unknown): Balance {
  const r = isRecord(raw) ? raw : {};
  return { work: clampInt(r.work, 0, 10, 5), rest: clampInt(r.rest, 0, 10, 5), diet: clampInt(r.diet, 0, 10, 5) };
}
/** The three corners of the balance triangle as SVG points (centre 50,52; radius 40 at 10). */
export function trianglePoints(b: Balance): string {
  const angles = [-90, 30, 150];
  return BALANCE_KEYS.map((k, i) => {
    const r = 4 + (b[k] / 10) * 36;
    const a = ((angles[i] as number) * Math.PI) / 180;
    return `${(50 + r * Math.cos(a)).toFixed(1)},${(52 + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

/** Days in a row with something done, counting back from the last entry (today, or yesterday if today is empty). */
export function streak(daysOldestFirst: boolean[]): number {
  const d = [...daysOldestFirst];
  if (d.length && !d[d.length - 1]) d.pop();
  let n = 0;
  for (let i = d.length - 1; i >= 0 && d[i]; i--) n++;
  return n;
}

/** Sorter score: how many cards were put in the right pile. */
export const sortScore = (answers: Record<number, string>, kinds: string[]): number =>
  kinds.filter((k, i) => answers[i] === k).length;

/** Sparkline points for the log (oldest left), scores 0-10 mapped into a w x h box. */
export function sparkPoints(entries: HealEntry[], pick: 'before' | 'after', w: number, h: number): string {
  const list = [...entries].sort((a, b) => a.at.localeCompare(b.at)).slice(-20);
  if (!list.length) return '';
  const step = list.length > 1 ? w / (list.length - 1) : 0;
  return list.map((e, i) => `${(list.length > 1 ? i * step : w / 2).toFixed(1)},${(h - (e[pick] / 10) * h).toFixed(1)}`).join(' ');
}
/** Average change (before minus after) across the log, one decimal; null when empty. */
export function avgDrop(entries: HealEntry[]): number | null {
  if (!entries.length) return null;
  const s = entries.reduce((sum, e) => sum + (e.before - e.after), 0);
  return Math.round((s / entries.length) * 10) / 10;
}
