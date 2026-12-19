/**
 * Members Royal Family & Empire page helpers: building the family tree from parent/wife links, progress
 * counts, the lit seats of the council ring, quiz score, and parsing saved values. Pure: unit tested.
 */

/** Anything that can sit in the family tree. */
export interface TreeNode {
  id: string;
  parent?: string;
  wife?: string;
}

/** The tree never draws deeper than this (guards against a loop in the data). */
export const MAX_DEPTH = 8;

/** The children of `id`, in data order. */
export const childrenOf = <T extends TreeNode>(all: readonly T[], id: string): T[] => all.filter((m) => m.parent === id && m.id !== id);

/** The wife drawn beside `id`, if any. */
export function wifeOf<T extends TreeNode>(all: readonly T[], id: string): T | undefined {
  const me = all.find((m) => m.id === id);
  if (!me?.wife || me.wife === id) return undefined;
  return all.find((m) => m.id === me.wife);
}

/** The top of the tree: members with no (known) parent who aren't drawn as someone's wife. */
export function rootsOf<T extends TreeNode>(all: readonly T[]): T[] {
  const ids = new Set(all.map((m) => m.id));
  const wives = new Set(all.flatMap((m) => (m.wife && m.wife !== m.id ? [m.wife] : [])));
  return all.filter((m) => (!m.parent || !ids.has(m.parent)) && !wives.has(m.id));
}

/** How many of `ids` are ticked in `done`, of how many, and the whole percent. */
export function progress(done: Readonly<Record<string, boolean>>, ids: readonly string[]): { n: number; total: number; pct: number } {
  const total = ids.length;
  const n = ids.filter((id) => done[id] === true).length;
  return { n, total, pct: total ? Math.round((100 * n) / total) : 0 };
}

/** Of `seats` drawn around the council, how many light up for n of total steps walked. */
export function litSeats(n: number, total: number, seats: number): number {
  if (!(total > 0) || !(seats > 0) || !Number.isFinite(n)) return 0;
  return Math.min(seats, Math.max(0, Math.round((seats * n) / total)));
}

/** Keep a step index inside 0..len-1 (0 when there are no steps). */
export function clampStep(i: number, len: number): number {
  if (len <= 0) return 0;
  const x = Number.isFinite(i) ? Math.floor(i) : 0;
  return Math.min(len - 1, Math.max(0, x));
}

/** Right answers: answers maps "0", "1"... to the chosen option index as a string. */
export function score(answers: Readonly<Record<string, string>>, key: readonly number[]): number {
  return key.reduce((s, a, i) => s + (answers[String(i)] === String(a) ? 1 : 0), 0);
}

/** How many of the first `total` questions have an answer saved. */
export function answeredCount(answers: Readonly<Record<string, string>>, total: number): number {
  return Object.keys(answers).filter((k) => /^\d+$/.test(k) && Number(k) < total).length;
}

/** A saved note: a string cut to `max` characters, or ''. */
export const parseNote = (raw: unknown, max: number): string => (typeof raw === 'string' ? raw.slice(0, Math.max(0, max)) : '');

/** A saved timer length if it is one of the offered options, else the first option (0 if none). */
export function parseMinutes(raw: unknown, options: readonly number[]): number {
  if (typeof raw === 'number' && options.includes(raw)) return raw;
  return options[0] ?? 0;
}
