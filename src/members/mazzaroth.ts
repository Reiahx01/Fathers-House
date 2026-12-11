/** Which house of the Mazzaroth a date falls in. Pure: unit tested. */

export interface Dated {
  id: string;
  start: [number, number];
}

const key = (m: number, d: number) => m * 100 + d;

/** The house whose season contains month/day (1-12, 1-31). Houses are sorted by start date first. */
export function houseOn<T extends Dated>(houses: readonly T[], month: number, day: number): T | undefined {
  if (!houses.length) return undefined;
  const sorted = [...houses].sort((a, b) => key(...a.start) - key(...b.start));
  const k = key(month, day);
  let cur = sorted[sorted.length - 1];
  for (const h of sorted) if (key(...h.start) <= k) cur = h;
  return cur;
}

/** A saved house id, if it's one of the known ones. */
export const parseHouse = (raw: unknown, ids: readonly string[]): string => (typeof raw === 'string' && ids.includes(raw) ? raw : '');

/** Position (percent from top-left) of house i of n on a ring, starting at the top, clockwise. */
export function ringPos(i: number, n: number, r = 40): [number, number] {
  const a = (i / n) * 2 * Math.PI - Math.PI / 2;
  return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
}
