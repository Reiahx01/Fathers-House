/** Members Diet page helpers: progress, the plate's colours, the per-day water & rest tally, the fasting timeline. Pure: unit tested. */

import { isRecord } from '../core/guards';

/** One day's tally: glasses of water and the ticks made. */
export interface DayEntry {
  w: number;
  t: Record<string, boolean>;
}

/** Tallies keyed by local date (YYYY-MM-DD). */
export type DayLog = Record<string, DayEntry>;

/** Most glasses one day can hold (a sanity cap on the counter, not a target). */
export const MAX_WATER = 40;
/** How many days of tallies are kept on the device. */
export const KEEP_DAYS = 14;

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const COLOR = /^#[0-9a-f]{3,8}$/i;
const pad = (n: number) => String(n).padStart(2, '0');

/** How many of `ids` are ticked, out of how many, and the share (0-1). */
export function progress(done: Record<string, boolean>, ids: readonly string[]): { n: number; total: number; p: number } {
  const n = ids.filter((id) => done[id] === true).length;
  return { n, total: ids.length, p: ids.length ? n / ids.length : 0 };
}

/** A step index kept inside 0..n-1 (0 when there are no steps). */
export function clampStep(i: number, n: number): number {
  if (n <= 0 || !Number.isFinite(i)) return 0;
  return Math.min(Math.max(0, Math.floor(i)), n - 1);
}

/** Equal plate slices, one per colour, as a CSS conic-gradient ('none' when the plate is empty). Non-hex colours are skipped. */
export function plateGradient(colors: readonly string[]): string {
  const ok = colors.filter((c) => COLOR.test(c));
  if (!ok.length) return 'none';
  const step = 360 / ok.length;
  const stops = ok.map((c, i) => `${c} ${Math.round(i * step)}deg ${Math.round((i + 1) * step)}deg`);
  return `conic-gradient(${stops.join(', ')})`;
}

const clampWater = (n: number) => Math.min(MAX_WATER, Math.max(0, Math.floor(n)));

function parseEntry(raw: unknown): DayEntry | null {
  if (!isRecord(raw)) return null;
  const w0 = raw.w;
  const t0 = raw.t;
  const w = typeof w0 === 'number' && Number.isFinite(w0) ? clampWater(w0) : 0;
  const t: Record<string, boolean> = {};
  if (isRecord(t0)) for (const [k, v] of Object.entries(t0)) if (v === true) t[k] = true;
  return { w, t };
}

/** The saved tally, keeping only well-formed days. */
export function parseLog(raw: unknown): DayLog {
  const out: DayLog = {};
  if (!isRecord(raw)) return out;
  for (const [k, v] of Object.entries(raw)) {
    if (!DAY.test(k)) continue;
    const e = parseEntry(v);
    if (e) out[k] = e;
  }
  return out;
}

/** A day's tally, or an empty one. */
export const dayOf = (log: DayLog, day: string): DayEntry => log[day] ?? { w: 0, t: {} };

/** How many ticks a day has. */
export const tickCount = (e: DayEntry): number => Object.values(e.t).filter((v) => v === true).length;

/** The last `n` local dates ending with `today` (oldest first). [] if `today` isn't YYYY-MM-DD. */
export function lastDays(today: string, n: number): string[] {
  if (!DAY.test(today) || n <= 0) return [];
  const parts = today.split('-').map(Number);
  const y = parts[0] ?? 0;
  const m = parts[1] ?? 1;
  const d = parts[2] ?? 1;
  const out: string[] = [];
  for (let k = n - 1; k >= 0; k--) {
    const x = new Date(y, m - 1, d - k);
    out.push(`${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`);
  }
  return out;
}

/** Drop days older than the last `keep` days (and any future-dated junk). */
export function pruneLog(log: DayLog, today: string, keep: number = KEEP_DAYS): DayLog {
  const days = new Set(lastDays(today, keep));
  return Object.fromEntries(Object.entries(log).filter(([k]) => days.has(k)));
}

/** Add (or take away) glasses on `day`, then prune. */
export function bumpWater(log: DayLog, day: string, delta: number): DayLog {
  const e = dayOf(log, day);
  return pruneLog({ ...log, [day]: { ...e, w: clampWater(e.w + delta) } }, day);
}

/** Flip one tick on `day`, then prune. */
export function toggleTick(log: DayLog, day: string, id: string): DayLog {
  const e = dayOf(log, day);
  const t = e.t[id] ? Object.fromEntries(Object.entries(e.t).filter(([k]) => k !== id)) : { ...e.t, [id]: true };
  return pruneLog({ ...log, [day]: { ...e, t } }, day);
}

/** Bar heights (0-1) relative to the biggest value (all 0 when nothing's counted). */
export function relHeights(values: readonly number[]): number[] {
  const max = Math.max(0, ...values);
  return values.map((v) => (max > 0 ? Math.max(0, v) / max : 0));
}

/** Where `hours` sits on the fasting timeline, 0-100, on a log scale up to `max` hours. */
export function lengthPercent(hours: number, max: number): number {
  if (!(hours > 0) || !(max > 0)) return 0;
  return Math.round(Math.min(1, Math.log1p(hours) / Math.log1p(max)) * 100);
}
