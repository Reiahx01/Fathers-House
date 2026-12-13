/** Your heaven journeys (way, destination, what came), kept on this device only. Pure: unit tested. */

import { isRecord } from '../core/guards';

export interface Journey {
  at: string;
  way: string;
  dest: string;
  /** The highest heaven reached on the ram way (1-7), if any. */
  level?: number;
  text: string;
}

export const MAX_TEXT = 4000;
export const MAX_JOURNEYS = 200;

export function parseJourneys(raw: unknown): Journey[] {
  if (!Array.isArray(raw)) return [];
  const out: Journey[] = [];
  for (const r of raw) {
    if (!isRecord(r)) continue;
    if (typeof r.at !== 'string' || Number.isNaN(Date.parse(r.at))) continue;
    if (typeof r.way !== 'string' || typeof r.dest !== 'string' || typeof r.text !== 'string' || !r.text.trim()) continue;
    const j: Journey = { at: r.at, way: r.way.slice(0, 40), dest: r.dest.slice(0, 200), text: r.text.slice(0, MAX_TEXT) };
    if (typeof r.level === 'number' && Number.isInteger(r.level) && r.level >= 1 && r.level <= 7) j.level = r.level;
    out.push(j);
  }
  return out.sort((a, b) => b.at.localeCompare(a.at)).slice(0, MAX_JOURNEYS);
}

export function addJourney(log: Journey[], e: Omit<Journey, 'at'>, now: Date): Journey[] {
  const text = e.text.trim();
  if (!text) return log;
  const j: Journey = { way: e.way, dest: e.dest.trim().slice(0, 200), text: text.slice(0, MAX_TEXT), at: now.toISOString() };
  if (e.level) j.level = e.level;
  return [j, ...log].slice(0, MAX_JOURNEYS);
}

export const removeJourney = (log: Journey[], at: string): Journey[] => log.filter((j) => j.at !== at);

/** A saved choice that must be one of `allowed` ('' otherwise). */
export const oneOf =
  (allowed: readonly string[]) =>
  (raw: unknown): string =>
    typeof raw === 'string' && allowed.includes(raw) ? raw : '';

/** Free text read back from storage (trimmed to a sane length). */
export const shortText = (raw: unknown): string => (typeof raw === 'string' ? raw.slice(0, 200) : '');

/** Count journeys per way, for the "which way am I wired?" tally. */
export function wayCounts(log: Journey[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const j of log) out[j.way] = (out[j.way] ?? 0) + 1;
  return out;
}
