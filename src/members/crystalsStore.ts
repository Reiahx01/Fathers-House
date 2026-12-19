/** Members Crystals & Stones page helpers: your collection (have / want / note), the finder's filters, progress. Pure: unit tested. */

import { isRecord } from '../core/guards';

export type CrystalStatus = 'have' | 'want';

/** One stone in your collection: a status, a note, or both. */
export interface Owned {
  s?: CrystalStatus;
  n?: string;
}

export type Collection = Record<string, Owned>;

/** Longest note kept per stone. */
export const NOTE_MAX = 1000;

const isStatus = (v: unknown): v is CrystalStatus => v === 'have' || v === 'want';

/** Drop an entry that has neither a status nor a note. */
function tidy(col: Collection, id: string, e: Owned): Collection {
  const next: Collection = { ...col };
  if (!e.s && !e.n) delete next[id];
  else next[id] = e;
  return next;
}

/** The saved collection, keeping only well-formed entries. */
export function parseCollection(raw: unknown): Collection {
  const out: Collection = {};
  if (!isRecord(raw)) return out;
  for (const [id, v] of Object.entries(raw)) {
    if (!isRecord(v)) continue;
    const e: Owned = {};
    if (isStatus(v.s)) e.s = v.s;
    if (typeof v.n === 'string' && v.n) e.n = v.n.slice(0, NOTE_MAX);
    if (e.s || e.n) out[id] = e;
  }
  return out;
}

/** Tap "have" or "want": sets it, or clears it if it was already set. Never mutates. */
export function withStatus(col: Collection, id: string, s: CrystalStatus): Collection {
  const cur = col[id] ?? {};
  const e: Owned = { ...cur };
  if (cur.s === s) delete e.s;
  else e.s = s;
  return tidy(col, id, e);
}

/** Save a note for a stone (trimmed to NOTE_MAX). An empty note is removed. */
export function withNote(col: Collection, id: string, note: string): Collection {
  const e: Owned = { ...(col[id] ?? {}) };
  const n = note.slice(0, NOTE_MAX);
  if (n) e.n = n;
  else delete e.n;
  return tidy(col, id, e);
}

/** How many stones carry this status. */
export const countStatus = (col: Collection, s: CrystalStatus): number => Object.values(col).filter((e) => e.s === s).length;

/** Colour bands where you have at least one of the stones he names. */
export function bandsOwned(bands: readonly { id: string; stones: readonly string[] }[], col: Collection): string[] {
  return bands.filter((b) => b.stones.some((id) => col[id]?.s === 'have')).map((b) => b.id);
}

export interface StoneFilter {
  /** Only these ids (a colour band), or null for all. */
  ids: readonly string[] | null;
  /** A use id, or '' for any. */
  use: string;
  /** An office id, or '' for any. */
  office: string;
  /** Only stones in your collection, or null for all. */
  mine: Collection | null;
}

/** The finder: every filter that's set must match. Keeps the original order. */
export function filterStones<T extends { id: string; uses: readonly string[]; offices: readonly string[] }>(stones: readonly T[], f: StoneFilter): T[] {
  return stones.filter(
    (x) =>
      (f.ids === null || f.ids.includes(x.id)) &&
      (!f.use || x.uses.includes(f.use)) &&
      (!f.office || x.offices.includes(f.office)) &&
      (f.mine === null || Boolean(f.mine[x.id]?.s)),
  );
}

/** How many of these ids are ticked. */
export function progress(done: Record<string, boolean>, ids: readonly string[]): { n: number; total: number } {
  return { n: ids.filter((id) => done[id] === true).length, total: ids.length };
}

/** Share (0 to 1) for drawing a glow; 0 when there's nothing to tick. */
export const share = (p: { n: number; total: number }): number => (p.total > 0 ? Math.min(1, Math.max(0, p.n / p.total)) : 0);
