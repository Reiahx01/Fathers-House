/** Members Spiritual Warfare page helpers: saved deliverance log, blocked powers. Pure: unit tested. */

import { isRecord } from '../core/guards';

export interface WarLogEntry {
  id: string;
  at: string;
  kind: string;
  notes: string[];
}

export const MAX_WAR_LOG = 60;

/** The saved log, cleaned (junk dropped), newest first. */
export function parseWarLog(raw: unknown): WarLogEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: WarLogEntry[] = [];
  for (const r of raw) {
    if (!isRecord(r)) continue;
    const { id, at, kind, notes } = r;
    if (typeof id !== 'string' || typeof at !== 'string' || Number.isNaN(Date.parse(at)) || typeof kind !== 'string') continue;
    if (!Array.isArray(notes) || !notes.every((n) => typeof n === 'string')) continue;
    out.push({ id, at, kind, notes: notes.map((n) => n.slice(0, 4000)) });
  }
  return out.sort((a, b) => b.at.localeCompare(a.at)).slice(0, MAX_WAR_LOG);
}

/** Add an entry (blank notes dropped; nothing added if every note is blank). */
export function addWarLog(log: WarLogEntry[], entry: WarLogEntry): WarLogEntry[] {
  const notes = entry.notes.map((n) => n.trim());
  if (!notes.some(Boolean)) return log;
  return [{ ...entry, notes }, ...log].slice(0, MAX_WAR_LOG);
}

export const removeWarLog = (log: WarLogEntry[], id: string): WarLogEntry[] => log.filter((e) => e.id !== id);

/** Ids of the powers blocked by the fears you've ticked. */
export function blockedPowers(powers: readonly { id: string }[], fears: Record<string, boolean>): string[] {
  return powers.filter((p) => fears[p.id] === true).map((p) => p.id);
}
