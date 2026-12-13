/** Move-awareness sessions for the nine parts, kept on this device only. Pure: unit tested. */

import { isRecord } from '../core/guards';

export interface AwareEntry {
  at: string;
  parts: string[];
  text: string;
}

export const MAX_TEXT = 4000;
export const MAX_ENTRIES = 200;

export function parseAware(raw: unknown, ids: readonly string[]): AwareEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: AwareEntry[] = [];
  for (const r of raw) {
    if (!isRecord(r) || typeof r.at !== 'string' || Number.isNaN(Date.parse(r.at))) continue;
    if (typeof r.text !== 'string' || !r.text.trim() || !Array.isArray(r.parts)) continue;
    const parts = r.parts.filter((p): p is string => typeof p === 'string' && ids.includes(p)).slice(0, 2);
    if (!parts.length) continue;
    out.push({ at: r.at, parts, text: r.text.slice(0, MAX_TEXT) });
  }
  return out.sort((a, b) => b.at.localeCompare(a.at)).slice(0, MAX_ENTRIES);
}

export function addAware(log: AwareEntry[], parts: string[], text: string, now: Date): AwareEntry[] {
  const t = text.trim();
  if (!t || !parts.length) return log;
  return [{ at: now.toISOString(), parts: parts.slice(0, 2), text: t.slice(0, MAX_TEXT) }, ...log].slice(0, MAX_ENTRIES);
}

export const removeAware = (log: AwareEntry[], at: string): AwareEntry[] => log.filter((e) => e.at !== at);

/** Toggle a part in a selection of at most two (the oldest drops off). */
export function togglePick(pick: string[], id: string): string[] {
  if (pick.includes(id)) return pick.filter((p) => p !== id);
  return [...pick, id].slice(-2);
}

/** How many saved sessions touched each part. */
export function partCounts(log: AwareEntry[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of log) for (const p of e.parts) out[p] = (out[p] ?? 0) + 1;
  return out;
}
