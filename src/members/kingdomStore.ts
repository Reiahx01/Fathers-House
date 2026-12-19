/** Members Kingdom Within page helpers: ticks and progress, the two-thirds vote, sprouts, the visit route, guide steps, the belief tub. Pure: unit tested. */

import { booleanRecord } from '../core/guards';

const clamp01 = (p: number): number => Math.min(1, Math.max(0, Number.isFinite(p) ? p : 0));

/** How many of the given ids are ticked (exactly true). */
export function countDone(done: Readonly<Record<string, boolean>>, ids: readonly string[]): number {
  return ids.filter((id) => done[id] === true).length;
}

/** Share (0 to 1) of the given ids that are ticked; 0 when there are none. */
export function progressOf(done: Readonly<Record<string, boolean>>, ids: readonly string[]): number {
  return ids.length ? countDone(done, ids) / ids.length : 0;
}

/** His reading of "if two agree": two-thirds or more of the offices. */
export function twoThirds(n: number, total: number): boolean {
  return total > 0 && n * 3 >= total * 2;
}

/** Flip one id in a boolean record, returning a new record (unticked ids are dropped). */
export function toggleId(rec: Readonly<Record<string, boolean>>, id: string): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(rec)) if (v === true && k !== id) out[k] = true;
  if (rec[id] !== true) out[id] = true;
  return out;
}

/** Saved ticks, keeping only known ids that are true (junk and stale ids are dropped). */
export function knownTicks(raw: unknown, ids: readonly string[]): Record<string, boolean> {
  const rec = booleanRecord(raw);
  const out: Record<string, boolean> = {};
  for (const id of ids) if (rec[id] === true) out[id] = true;
  return out;
}

/** How many sprouts to draw on your lands for progress p (0 to 1). */
export function sprouts(p: number, max: number): number {
  return Math.round(clamp01(p) * Math.max(0, Math.floor(max)));
}

/** The visit route as SVG polyline points ("x,y x,y"), in step order; unknown ids are skipped. */
export function routePoints(places: readonly { id: string; x: number; y: number }[], ids: readonly string[]): string {
  const pts: string[] = [];
  for (const id of ids) {
    const p = places.find((x) => x.id === id);
    if (p) pts.push(`${p.x},${p.y}`);
  }
  return pts.join(' ');
}

/** A saved choice that must be one of the allowed ids; otherwise the fallback. */
export function oneOf<T extends string>(raw: unknown, allowed: readonly T[], fallback: T): T {
  return typeof raw === 'string' && (allowed as readonly string[]).includes(raw) ? (raw as T) : fallback;
}

/** A guide position: -1 = not started, 0..total-1 = a step, total = finished. */
export function clampStep(i: number, total: number): number {
  if (!Number.isFinite(i)) return -1;
  return Math.min(Math.max(0, total), Math.max(-1, Math.trunc(i)));
}

/** The belief tub: how full it is, and whether the mix has become dense enough to drop in. */
export function tubOf(n: number, dense: number): { fill: number; dense: boolean } {
  const need = Math.max(1, Math.floor(dense));
  const fill = clamp01(n / need);
  return { fill, dense: fill >= 1 };
}
