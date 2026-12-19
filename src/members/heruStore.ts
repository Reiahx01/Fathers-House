/** Members Four Sons of Heru page helpers: the "where am I on the path" self-check, saved choices, the compass. Pure: unit tested. */

/** How many of a son's signs you've ticked, per son id. */
export function signCounts(sons: readonly { id: string; signs: readonly { id: string }[] }[], ticked: Record<string, boolean>): Record<string, { n: number; total: number }> {
  const out: Record<string, { n: number; total: number }> = {};
  for (const s of sons) out[s.id] = { n: s.signs.filter((g) => ticked[g.id] === true).length, total: s.signs.length };
  return out;
}

/**
 * The son whose signs you've ticked the largest share of ('' if none). A tie goes to the later
 * stage, since each stage builds on the ones before it.
 */
export function leaning(sons: readonly { id: string; signs: readonly { id: string }[] }[], ticked: Record<string, boolean>): string {
  let best = '';
  let share = 0;
  for (const s of sons) {
    if (!s.signs.length) continue;
    const p = s.signs.filter((g) => ticked[g.id] === true).length / s.signs.length;
    if (p > 0 && p >= share) {
      best = s.id;
      share = p;
    }
  }
  return best;
}

/** A saved id if it's one of the allowed ids, else ''. */
export const parseChoice = (raw: unknown, ids: readonly string[]): string => (typeof raw === 'string' && ids.includes(raw) ? raw : '');

/** A saved number of minutes if it's one of the options, else the fallback. */
export const parseMinutes = (raw: unknown, options: readonly number[], fallback: number): number =>
  typeof raw === 'number' && options.includes(raw) ? raw : fallback;

/** Where the "you are here" marker sits on the track (percent from the left), or null if no stage chosen. */
export function pathPoint(index: number, count: number): number | null {
  if (!Number.isInteger(index) || index < 0 || count <= 0 || index >= count) return null;
  return ((index + 0.5) / count) * 100;
}

export type Slot = 'n' | 'e' | 's' | 'w';
const SLOTS: Record<string, Slot> = { north: 'n', east: 'e', south: 's', west: 'w' };

/** "North" -> 'n' (for placing a son on the compass); unknown words -> ''. */
export const dirSlot = (dir: string): Slot | '' => SLOTS[dir.trim().toLowerCase()] ?? '';

/** How many of these ids are marked true. */
export const triedCount = (rec: Record<string, boolean>, ids: readonly string[]): number => ids.filter((id) => rec[id] === true).length;
