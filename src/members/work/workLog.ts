/** Saved "Put it to work" sessions. Pure: unit tested. Kept on this device only. */

import { isRecord, isStringArray } from '../../core/guards';

export interface WorkEntry {
  id: string;
  at: string;
  ctx: string;
  label: string;
  intent: string;
  came: string;
  kinds: string[];
  release: string;
}

export const MAX_ENTRIES = 300;
export const MAX_TEXT = 5000;

const str = (x: unknown, max = MAX_TEXT): string | null => (typeof x === 'string' ? x.slice(0, max) : null);

function entryOf(raw: unknown): WorkEntry | null {
  if (!isRecord(raw)) return null;
  const id = str(raw.id, 64);
  const at = str(raw.at, 40);
  const ctx = str(raw.ctx, 64);
  const label = str(raw.label, 200);
  const intent = str(raw.intent);
  const came = str(raw.came);
  const release = str(raw.release);
  if (!id || !at || Number.isNaN(Date.parse(at)) || ctx === null || label === null || intent === null || came === null || release === null) return null;
  const kinds = isStringArray(raw.kinds) ? raw.kinds.slice(0, 10).map((k) => k.slice(0, 40)) : [];
  return { id, at, ctx, label, intent, came, kinds, release };
}

/** Whatever is stored becomes a clean list, newest first. */
export function parseLog(raw: unknown): WorkEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: WorkEntry[] = [];
  for (const r of raw) {
    const e = entryOf(r);
    if (e) out.push(e);
  }
  return out.sort((a, b) => b.at.localeCompare(a.at)).slice(0, MAX_ENTRIES);
}

export function addEntry(log: WorkEntry[], e: Omit<WorkEntry, 'id' | 'at'>, now: Date, id: string): WorkEntry[] {
  const entry: WorkEntry = {
    id,
    at: now.toISOString(),
    ctx: e.ctx,
    label: e.label.slice(0, 200),
    intent: e.intent.slice(0, MAX_TEXT),
    came: e.came.slice(0, MAX_TEXT),
    kinds: e.kinds.slice(0, 10),
    release: e.release.slice(0, MAX_TEXT),
  };
  return [entry, ...log].slice(0, MAX_ENTRIES);
}

export function removeEntry(log: WorkEntry[], id: string): WorkEntry[] {
  return log.filter((e) => e.id !== id);
}
