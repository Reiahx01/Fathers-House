/** Members Times, Seasons & Prayer page helpers: your day vs the watches, the week of watches, triunion. Pure: unit tested. */

import { isRecord } from '../core/guards';

/** The eight 3-hour watches, starting at 6 p.m. when the Hebrew day begins. */
export const WATCH_STARTS = [18, 21, 0, 3, 6, 9, 12, 15] as const;

/** Is hour h inside [from, to) on a 24-hour clock (wrapping past midnight)? from === to means an empty window. */
export function inWindow(h: number, from: number, to: number): boolean {
  if (from === to) return false;
  return from < to ? h >= from && h < to : h >= from || h < to;
}

/** For each hour 0-23: true if it's outside both your sleep and your work windows. */
export function freeHours(sleep: readonly [number, number], work: readonly [number, number]): boolean[] {
  return Array.from({ length: 24 }, (_, h) => !inWindow(h, sleep[0], sleep[1]) && !inWindow(h, work[0], work[1]));
}

/** Share (0, 1/3, 2/3 or 1) of a watch's three hours that are free. */
export function watchFit(free: readonly boolean[], start: number): number {
  let n = 0;
  for (let i = 0; i < 3; i++) if (free[(start + i) % 24]) n += 1;
  return n / 3;
}

/** Watch boundaries you're free on both sides of: pray across them to touch two watches. */
export const overlapHours = (free: readonly boolean[]): number[] => WATCH_STARTS.filter((b) => free[(b + 23) % 24] === true && free[b] === true);

const pad = (n: number) => String(n).padStart(2, '0');

/** The Monday that starts this date's week, as YYYY-MM-DD (local time). */
export function weekStart(d: Date): string {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
}

/** The watches ticked this week (an old week's ticks are dropped). */
export function parseWeek(raw: unknown, week: string): Record<string, boolean> {
  if (!isRecord(raw) || raw.week !== week || !isRecord(raw.done)) return {};
  const out: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(raw.done)) if (v === true) out[k] = true;
  return out;
}

/** A saved [from, to] pair of hours, or the fallback. */
export function parseHours(raw: unknown, fallback: [number, number]): [number, number] {
  if (Array.isArray(raw) && raw.length === 2 && raw.every((n) => Number.isInteger(n) && n >= 0 && n < 24)) return [raw[0] as number, raw[1] as number];
  return fallback;
}

const clamp01 = (p: number) => Math.min(1, Math.max(0, Number.isFinite(p) ? p : 0));

/** Distance of each of the three circles from the middle as they merge (p from 0 to 1). */
export const mergeOffset = (p: number, r: number): number => r * (1 - clamp01(p));

/** Union aims at 100%, triunion at 300% (his framing): the label as the circles merge. */
export const unionPercent = (p: number): number => Math.round(100 + 200 * clamp01(p));
