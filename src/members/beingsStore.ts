/** Beings a member has designed, kept on this device only. Pure: unit tested. */

import { isRecord } from '../core/guards';

export interface LogEntry {
  at: string;
  text: string;
}

export interface Being {
  id: string;
  name: string;
  job: string;
  realms: string[];
  form: string;
  ball: boolean;
  personality: string;
  abilities: string;
  created: string;
  status: string;
  log: LogEntry[];
}

export const MAX_BEINGS = 60;
export const MAX_TEXT = 1000;
const str = (x: unknown, n = MAX_TEXT) => (typeof x === 'string' ? x.slice(0, n) : '');
const okDate = (x: unknown): x is string => typeof x === 'string' && !Number.isNaN(Date.parse(x));

export function parseBeings(raw: unknown, realmIds: readonly string[], statusIds: readonly string[]): Being[] {
  if (!Array.isArray(raw)) return [];
  const out: Being[] = [];
  const seen = new Set<string>();
  for (const r of raw) {
    if (!isRecord(r) || typeof r.id !== 'string' || seen.has(r.id) || !str(r.name).trim() || !okDate(r.created)) continue;
    seen.add(r.id);
    const realms = Array.isArray(r.realms) ? r.realms.filter((x): x is string => typeof x === 'string' && realmIds.includes(x)) : [];
    const log = Array.isArray(r.log) ? r.log.filter((e): e is LogEntry => isRecord(e) && okDate(e.at) && typeof e.text === 'string' && e.text.trim() !== '').map((e) => ({ at: e.at, text: e.text.slice(0, MAX_TEXT) })) : [];
    out.push({
      id: r.id,
      name: str(r.name, 80).trim(),
      job: str(r.job),
      realms,
      form: str(r.form),
      ball: r.ball === true,
      personality: str(r.personality),
      abilities: str(r.abilities),
      created: r.created,
      status: typeof r.status === 'string' && statusIds.includes(r.status) ? r.status : (statusIds[0] ?? ''),
      log: log.slice(0, 100),
    });
  }
  return out.slice(0, MAX_BEINGS);
}

/** Everything a design needs before you make it. */
export function readiness(d: { name: string; job: string; realms: string[] }, checks: { ceiling: boolean; budget: boolean; calm: boolean }, astral: boolean): string[] {
  const missing: string[] = [];
  if (!d.name.trim()) missing.push('name');
  if (!d.job.trim()) missing.push('job');
  if (!d.realms.length) missing.push('realm');
  if (!checks.ceiling) missing.push('ceiling');
  if (!checks.budget) missing.push('budget');
  if (astral && !checks.calm) missing.push('calm');
  return missing;
}

export const addBeing = (list: Being[], b: Being): Being[] => (list.length >= MAX_BEINGS ? list : [b, ...list]);
export const setStatus = (list: Being[], id: string, status: string): Being[] => list.map((b) => (b.id === id ? { ...b, status } : b));
export const removeBeing = (list: Being[], id: string): Being[] => list.filter((b) => b.id !== id);
export function addLog(list: Being[], id: string, text: string, now: Date): Being[] {
  const t = text.trim().slice(0, MAX_TEXT);
  if (!t) return list;
  return list.map((b) => (b.id === id ? { ...b, log: [{ at: now.toISOString(), text: t }, ...b.log].slice(0, 100) } : b));
}
