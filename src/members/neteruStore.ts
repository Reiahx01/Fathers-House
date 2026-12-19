/**
 * Members Neteru Encyclopedia page helpers: "my neteru" (met / studying) saved on the device, search and
 * filters over the cards, which chapter page holds a card's full entry, and a seeded domains quiz.
 * Pure (no React, no DOM): unit tested in tests/unit/neteru-members.test.ts.
 */

import { isRecord } from '../core/guards';

export type NtStatus = 'met' | 'studying';
export const STATUSES: readonly NtStatus[] = ['studying', 'met'];

/** The card fields the helpers need (NeteruCard in types.ts has these and more). */
export interface NtCardLike {
  id: string;
  title: string;
  name: string;
  group: string;
  means: string;
  his: string;
  domains: string[];
  ctx: string;
  role: string;
  element: string;
  family: string[];
}

export interface NtFilter {
  q: string;
  group: string;
  family: string;
  role: string;
  element: string;
  /** '' = everyone, 'any' = met or studying, or one status. */
  mine: '' | 'any' | NtStatus;
}

export const EMPTY_FILTER: NtFilter = { q: '', group: '', family: '', role: '', element: '', mine: '' };

const isStatus = (v: unknown): v is NtStatus => v === 'met' || v === 'studying';

/** Saved "my neteru": card id -> status (anything else is dropped). */
export function parseStatus(raw: unknown): Record<string, NtStatus> {
  const out: Record<string, NtStatus> = {};
  if (isRecord(raw)) for (const [k, v] of Object.entries(raw)) if (isStatus(v)) out[k] = v;
  return out;
}

/** Set a card's status, or clear it if it already has that status. Returns a new record. */
export function toggleStatus(map: Readonly<Record<string, NtStatus>>, id: string, s: NtStatus): Record<string, NtStatus> {
  const next = { ...map };
  if (next[id] === s) delete next[id];
  else next[id] = s;
  return next;
}

/** How many of these cards are met / studying. */
export function countStatus(map: Readonly<Record<string, NtStatus>>, ids: readonly string[]): { met: number; studying: number; total: number } {
  let met = 0;
  let studying = 0;
  for (const id of ids) {
    if (map[id] === 'met') met += 1;
    else if (map[id] === 'studying') studying += 1;
  }
  return { met, studying, total: ids.length };
}

/** A saved string record with every value cut to `max` characters (for the chakra notes). */
export function clipRecord(raw: unknown, max: number): Record<string, string> {
  const out: Record<string, string> = {};
  if (isRecord(raw)) for (const [k, v] of Object.entries(raw)) if (typeof v === 'string' && v.trim()) out[k] = v.slice(0, max);
  return out;
}

/** A saved best quiz score (a whole number from 0), or 0. */
export function parseBest(raw: unknown): number {
  return typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 ? raw : 0;
}

/** "12. Ausar (Osiris)" -> "Ausar (Osiris)". */
export const stripNum = (title: string): string => title.replace(/^\d+\.\s*/, '');

/** Every word of the query appears somewhere in the text (case-insensitive). */
export function matches(q: string, text: string): boolean {
  const hay = text.toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
}

const searchText = (c: NtCardLike): string => [c.title, c.means, c.his, c.domains.join(' '), c.ctx, c.role, c.element].join(' ');

/** The cards that pass the search box and every chosen filter. */
export function filterCards<T extends NtCardLike>(cards: readonly T[], f: NtFilter, status: Readonly<Record<string, NtStatus>>): T[] {
  return cards.filter((c) => {
    if (f.group && c.group !== f.group) return false;
    if (f.family && !c.family.includes(f.family)) return false;
    if (f.role && c.role !== f.role) return false;
    if (f.element && c.element !== f.element) return false;
    if (f.mine === 'any' && !status[c.id]) return false;
    if ((f.mine === 'met' || f.mine === 'studying') && status[c.id] !== f.mine) return false;
    return f.q.trim() ? matches(f.q, searchText(c)) : true;
  });
}

/** True if any filter (or the search box) is set. */
export const isFiltered = (f: NtFilter): boolean => Boolean(f.q.trim() || f.group || f.family || f.role || f.element || f.mine);

/** Distinct non-empty values, in order of first appearance (for the role / element pickers). */
export function optionsOf<T>(items: readonly T[], pick: (x: T) => string): string[] {
  const out: string[] = [];
  for (const x of items) {
    const v = pick(x);
    if (v && !out.includes(v)) out.push(v);
  }
  return out;
}

/** 1-based number of the chapter page whose title starts with `page` (leading emoji ignored), or 0. */
export function pageIndex(titles: readonly string[], page: string): number {
  const want = page.toLowerCase();
  const i = titles.findIndex((t) => t.replace(/^[^\p{L}\p{N}]+/u, '').toLowerCase().startsWith(want));
  return i + 1;
}

/** Keep an index inside 0..n-1 (wrapping), 0 for an empty list. */
export function wrapIndex(i: number, n: number): number {
  if (n <= 0 || !Number.isFinite(i)) return 0;
  return ((Math.floor(i) % n) + n) % n;
}

/** A small seeded random number generator (mulberry32), so a quiz can be rebuilt the same way. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A shuffled copy (Fisher-Yates with the seeded generator). */
export function shuffle<T>(items: readonly T[], seed: number): T[] {
  const out = [...items];
  const r = rng(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    const a = out[i] as T;
    out[i] = out[j] as T;
    out[j] = a;
  }
  return out;
}

export interface NtQuestion {
  /** Id of the card whose domains are shown. */
  answer: string;
  /** Card ids to choose from (includes the answer). */
  options: string[];
}

/**
 * "Whose domains are these?": `count` questions from cards that have domains, each with up to `nOpts`
 * choices. Same seed, same quiz.
 */
export function makeQuiz(cards: readonly Pick<NtCardLike, 'id' | 'domains'>[], seed: number, count: number, nOpts = 4): NtQuestion[] {
  const pool = cards.filter((c) => c.domains.length > 0);
  if (pool.length < 2) return [];
  const picks = shuffle(pool, seed).slice(0, Math.max(0, count));
  return picks.map((c, k) => {
    const others = shuffle(
      pool.filter((x) => x.id !== c.id),
      seed + k + 1,
    ).slice(0, Math.max(1, nOpts - 1));
    return { answer: c.id, options: shuffle([c.id, ...others.map((x) => x.id)], seed * 31 + k) };
  });
}

/** How many answers (question index -> chosen card id) are right. */
export function scoreQuiz(qs: readonly NtQuestion[], answers: Readonly<Record<string, string>>): number {
  return qs.reduce((n, q, i) => (answers[String(i)] === q.answer ? n + 1 : n), 0);
}
