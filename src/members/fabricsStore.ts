/** Members Fabrics & Garments page helpers: the log meter, ladder order, the wardrobe tally, progress, layered cloaks. Pure: unit tested. */

import { isRecord } from '../core/guards';

/** Top of the drawn meter (his numbers run from ~0 to ~5,000). */
export const METER_MAX = 10000;

/** Where his number sits on a log meter from 1 to `max`, as a percent (0-100, one decimal). 1 or less sits at 0. */
export function meterPos(val: number, max: number = METER_MAX): number {
  if (!Number.isFinite(val) || val <= 1 || max <= 1) return 0;
  return Math.min(100, Math.round((Math.log10(val) / Math.log10(max)) * 1000) / 10);
}

/** Highest first; ties keep their order. */
export function byValue<T extends { val: number }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => b.val - a.val);
}

/** How many of `ids` are ticked. */
export function progress(done: Readonly<Record<string, boolean>>, ids: readonly string[]): { n: number; total: number } {
  return { n: ids.filter((id) => done[id] === true).length, total: ids.length };
}

/** Saved wardrobe picks: slot id -> fabric id, keeping only known fabrics. */
export function parseChoices(raw: unknown, allowed: readonly string[]): Record<string, string> {
  const out: Record<string, string> = {};
  if (!isRecord(raw)) return out;
  for (const [k, v] of Object.entries(raw)) if (typeof v === 'string' && allowed.includes(v)) out[k] = v;
  return out;
}

/** A copy of the picks with one slot set (an empty value clears it). */
export function setChoice(cur: Readonly<Record<string, string>>, slot: string, value: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(cur)) if (k !== slot) out[k] = v;
  if (value) out[slot] = value;
  return out;
}

export interface Tally {
  picked: number;
  favor: number;
  /** The wool + linen rung was picked somewhere. */
  mix: boolean;
  /** More than half of the picked pieces are in his favored group ("the majority in your favor"). */
  inFavor: boolean;
}

/** Count the picked slots and how many are in fabrics he favors. */
export function tally(choices: Readonly<Record<string, string>>, slots: readonly string[], fabrics: readonly { id: string; favor: boolean }[], mixId: string): Tally {
  let picked = 0;
  let favor = 0;
  let mix = false;
  for (const s of slots) {
    const f = fabrics.find((x) => x.id === choices[s]);
    if (!f) continue;
    picked += 1;
    if (f.favor) favor += 1;
    if (f.id === mixId) mix = true;
  }
  return { picked, favor, mix, inFavor: picked > 0 && favor * 2 > picked };
}

/** Cloaks drawn on the figure at step i (-1 = not begun, n = finished): one at a time, or all so far when layering. */
export function wornLayers(i: number, n: number, layer: boolean): number {
  if (!Number.isFinite(i) || i < 0 || n <= 0) return 0;
  if (layer) return Math.min(n, Math.floor(i) + 1);
  return i < n ? 1 : 0;
}
