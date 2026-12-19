/** Members Energies page helpers: the frequency dial's "my day", the one tone, exercise filters, the mastery tubes. Pure: unit tested. */

import { isRecord } from '../core/guards';

export const WORLDS = ['natural', 'astral', 'spirit'] as const;
export type WorldId = (typeof WORLDS)[number];
/** Which world an exercise works with: one of the three, any of them, or all three at once. */
export type ExWorld = WorldId | 'any' | 'all';
/** '' shows every exercise. */
export type ExFilter = WorldId | '';

const clamp01 = (p: number): number => Math.min(1, Math.max(0, Number.isFinite(p) ? p : 0));

export const isWorld = (v: unknown): v is WorldId => typeof v === 'string' && (WORLDS as readonly string[]).includes(v);

/** Today's dial ticks (another day's ticks are dropped, junk ignored). */
export function parseDay(raw: unknown, day: string): Record<string, boolean> {
  if (!isRecord(raw) || raw.day !== day || !isRecord(raw.done)) return {};
  const out: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(raw.done)) if (v === true) out[k] = true;
  return out;
}

/** Flip one tick and return the value to save. */
export function toggleDay(done: Record<string, boolean>, day: string, id: string): { day: string; done: Record<string, boolean> } {
  const next = { ...done };
  if (next[id]) delete next[id];
  else next[id] = true;
  return { day, done: next };
}

/** Needle position 0..1: starts mid-dial, raising ticks push it up, lowering ticks pull it down (each side up to half). */
export function dialLevel(items: readonly { id: string; dir: 'up' | 'down' }[], done: Record<string, boolean>): number {
  let up = 0;
  let ups = 0;
  let down = 0;
  let downs = 0;
  for (const it of items) {
    if (it.dir === 'up') {
      ups += 1;
      if (done[it.id]) up += 1;
    } else {
      downs += 1;
      if (done[it.id]) down += 1;
    }
  }
  return clamp01(0.5 + (ups ? (0.5 * up) / ups : 0) - (downs ? (0.5 * down) / downs : 0));
}

/** Which of `count` equal zones (low → high) a level falls in. */
export const zoneOf = (level: number, count: number): number => (count <= 0 ? 0 : Math.min(count - 1, Math.floor(clamp01(level) * count)));

/** Needle angle in degrees: -90 (low, left) to 90 (high, right). */
export const needleDeg = (level: number): number => Math.round(-90 + 180 * clamp01(level));

/** A saved tone, if it's one of the allowed frequencies; 0 means none. */
export function parseTone(raw: unknown, allowed: readonly number[]): number {
  return typeof raw === 'number' && allowed.includes(raw) ? raw : 0;
}

/** Wave animation period: 174 Hz → 2.4 s (slow) down to 963 Hz → 0.6 s (fast). */
export function waveSeconds(hz: number): number {
  const p = clamp01((hz - 174) / (963 - 174));
  return Math.round((2.4 - 1.8 * p) * 100) / 100;
}

/** The worlds an exercise counts toward ('any' and 'all' count toward all three). */
export const worldsOf = (w: ExWorld): WorldId[] => (w === 'any' || w === 'all' ? [...WORLDS] : [w]);

export function filterExercises<T extends { world: ExWorld }>(list: readonly T[], f: ExFilter): T[] {
  return f ? list.filter((x) => worldsOf(x.world).includes(f)) : [...list];
}

/** Exercises tried / available for each world. */
export function mastery(list: readonly { id: string; world: ExWorld }[], tried: Record<string, boolean>): Record<WorldId, { n: number; total: number }> {
  const out: Record<WorldId, { n: number; total: number }> = { natural: { n: 0, total: 0 }, astral: { n: 0, total: 0 }, spirit: { n: 0, total: 0 } };
  for (const x of list) {
    for (const w of worldsOf(x.world)) {
      out[w].total += 1;
      if (tried[x.id] === true) out[w].n += 1;
    }
  }
  return out;
}

/** n / total as 0..1 (0 when there's nothing to count). */
export const share = (n: number, total: number): number => (total > 0 ? clamp01(n / total) : 0);
