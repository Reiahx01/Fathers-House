/** The visitor's own Divinity Chart answers, kept on this device only. Pure: unit tested. */

import { isRecord } from '../core/guards';

export const DIV_FIELDS = ['me', 'aspects', 'assoc', 'mother', 'father', 'son', 'impressions'] as const;
export type DivField = (typeof DIV_FIELDS)[number];
/** force id -> field -> text */
export type DivAnswers = Record<string, Partial<Record<DivField, string>>>;

export interface DivLogEntry {
  at: string;
  force: string;
  from: string;
  text: string;
}

export const MAX_FIELD = 2000;
export const MAX_LOG = 200;

export function parseAnswers(raw: unknown): DivAnswers {
  const out: DivAnswers = {};
  if (!isRecord(raw)) return out;
  for (const [force, rec] of Object.entries(raw)) {
    if (!isRecord(rec)) continue;
    const row: Partial<Record<DivField, string>> = {};
    for (const f of DIV_FIELDS) {
      const v = rec[f];
      if (typeof v === 'string' && v.trim()) row[f] = v.slice(0, MAX_FIELD);
    }
    if (Object.keys(row).length) out[force] = row;
  }
  return out;
}

export function setField(a: DivAnswers, force: string, field: DivField, text: string): DivAnswers {
  const row = { ...(a[force] ?? {}) };
  if (text) row[field] = text.slice(0, MAX_FIELD);
  else delete row[field];
  const next = { ...a, [force]: row };
  if (!Object.keys(row).length) delete next[force];
  return next;
}

/** Add a name to a comma list unless it's already there. */
export function addName(list: string, name: string): string {
  const items = list.split(',').map((s) => s.trim()).filter(Boolean);
  if (items.some((s) => s.toLowerCase() === name.toLowerCase())) return list;
  return [...items, name].join(', ');
}

export function parseLog(raw: unknown): DivLogEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: DivLogEntry[] = [];
  for (const r of raw) {
    if (isRecord(r) && typeof r.at === 'string' && !Number.isNaN(Date.parse(r.at)) && typeof r.force === 'string' && typeof r.from === 'string' && typeof r.text === 'string' && r.text.trim())
      out.push({ at: r.at, force: r.force, from: r.from, text: r.text.slice(0, MAX_FIELD) });
  }
  return out.sort((a, b) => b.at.localeCompare(a.at)).slice(0, MAX_LOG);
}

export function addLog(log: DivLogEntry[], e: Omit<DivLogEntry, 'at'>, now: Date): DivLogEntry[] {
  if (!e.text.trim()) return log;
  return [{ ...e, text: e.text.trim().slice(0, MAX_FIELD), at: now.toISOString() }, ...log].slice(0, MAX_LOG);
}

/** Forces with "what I am here" filled in. */
export const openedCount = (a: DivAnswers, ids: readonly string[]): number => ids.filter((id) => Boolean(a[id]?.me)).length;

/** The whole chart as plain text, for copying into a journal. */
export function chartText(a: DivAnswers, forces: { id: string; name: string }[], labels: Record<DivField, string>, log: DivLogEntry[]): string {
  const lines: string[] = ['Divinity Chart', ''];
  for (const f of forces) {
    lines.push(f.name);
    for (const k of DIV_FIELDS) lines.push(`  ${labels[k]}: ${a[f.id]?.[k] ?? ''}`);
    const entries = log.filter((e) => e.force === f.id);
    for (const e of entries) lines.push(`  ${e.at.slice(0, 10)} (${e.from}): ${e.text}`);
    lines.push('');
  }
  return lines.join('\n').trimEnd() + '\n';
}
