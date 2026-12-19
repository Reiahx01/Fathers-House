/** Members Herbs & Plants page helpers: filtering the plant finder, the "my apothecary" shelf, the oil chart, the food ladder, tried count. Pure: unit tested. */

import { isRecord } from '../core/guards';

/** Filter value meaning "no filter". */
export const ALL = '';
/** Use-filter value meaning "only plants on my shelf". */
export const MINE = 'mine';

export type ShelfStatus = 'have' | 'want';
export type Shelf = Record<string, ShelfStatus>;

/** A saved shelf: keeps only 'have' / 'want' values. */
export function parseShelf(raw: unknown): Shelf {
  const out: Shelf = {};
  if (isRecord(raw)) for (const [k, v] of Object.entries(raw)) if (v === 'have' || v === 'want') out[k] = v;
  return out;
}

/** Set a plant's status; choosing the status it already has takes it off the shelf. */
export function toggleShelf(shelf: Shelf, id: string, status: ShelfStatus): Shelf {
  const rest = Object.fromEntries(Object.entries(shelf).filter(([k]) => k !== id)) as Shelf;
  return shelf[id] === status ? rest : { ...rest, [id]: status };
}

/** How many known plants you have / want (ids no longer on the page are ignored). */
export function shelfCounts(shelf: Shelf, ids: readonly string[]): { have: number; want: number } {
  let have = 0;
  let want = 0;
  for (const id of ids) {
    if (shelf[id] === 'have') have += 1;
    else if (shelf[id] === 'want') want += 1;
  }
  return { have, want };
}

/** Plants on the shelf with this status, in page order. */
export function shelfList<T extends { id: string }>(list: readonly T[], shelf: Shelf, status: ShelfStatus): T[] {
  return list.filter((p) => shelf[p.id] === status);
}

/** The finder: by use (or MINE = on my shelf) and by member. ALL skips a filter. */
export function filterPlants<T extends { id: string; uses: readonly string[]; who: readonly string[] }>(list: readonly T[], use: string, who: string, shelf: Shelf): T[] {
  return list.filter((p) => {
    const useOk = use === ALL || (use === MINE ? shelf[p.id] !== undefined : p.uses.includes(use));
    return useOk && (who === ALL || p.who.includes(who));
  });
}

/** How many plants carry each id in a list field (for the counts on the filter chips). */
export function countBy<T>(list: readonly T[], pick: (x: T) => readonly string[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const x of list) for (const k of pick(x)) out[k] = (out[k] ?? 0) + 1;
  return out;
}

/** Oils he gives a number for, highest first. */
export function oilsByNumber<T extends { mhz?: number }>(list: readonly T[]): (T & { mhz: number })[] {
  return list.filter((p): p is T & { mhz: number } => typeof p.mhz === 'number' && Number.isFinite(p.mhz)).sort((a, b) => b.mhz - a.mhz);
}

/** A value as a percent of the largest (0-100, one decimal). */
export function barPercent(value: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return 0;
  return Math.round(Math.min(100, Math.max(0, (value / max) * 100)) * 10) / 10;
}

/** Drawn energy left at rung i of n on the food ladder: 1 at the top down to 0.35 at the bottom (an illustration). */
export function energyShare(i: number, n: number): number {
  if (n <= 1) return 1;
  const k = Math.min(n - 1, Math.max(0, Math.floor(i)));
  return Math.round((1 - (0.65 * k) / (n - 1)) * 100) / 100;
}

/** How many of these practice ids are marked tried. */
export function triedCount(tried: Readonly<Record<string, boolean>>, ids: readonly string[]): number {
  return ids.filter((id) => tried[id] === true).length;
}
