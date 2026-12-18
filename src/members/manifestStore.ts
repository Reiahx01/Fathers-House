/** "My garden": manifestations planted in the studio, kept on this device only. Pure: unit tested. */

import { isRecord } from '../core/guards';

export type Stage = 'seed' | 'sprout' | 'bloom';
export const STAGES: readonly Stage[] = ['seed', 'sprout', 'bloom'];

export interface Seed {
  id: string;
  at: string;
  intent: string;
  kind: string;
  sees: string;
  feels: string;
  decree: string;
  capacity: number;
  stage: Stage;
  spoken: number;
  bloomedAt?: string;
  notes: { at: string; text: string }[];
}

export const MAX_TEXT = 1000;
export const MAX_SEEDS = 100;
const cut = (v: unknown, n = MAX_TEXT): string => (typeof v === 'string' ? v.slice(0, n) : '');
const isDate = (v: unknown): v is string => typeof v === 'string' && !Number.isNaN(Date.parse(v));

export function parseGarden(raw: unknown): Seed[] {
  if (!Array.isArray(raw)) return [];
  const out: Seed[] = [];
  for (const r of raw) {
    if (!isRecord(r) || typeof r.id !== 'string' || !isDate(r.at)) continue;
    const intent = cut(r.intent).trim();
    if (!intent) continue;
    const stage = STAGES.includes(r.stage as Stage) ? (r.stage as Stage) : 'seed';
    const cap = typeof r.capacity === 'number' && Number.isFinite(r.capacity) ? Math.min(10, Math.max(1, Math.round(r.capacity))) : 5;
    const spoken = typeof r.spoken === 'number' && Number.isFinite(r.spoken) ? Math.min(9999, Math.max(0, Math.floor(r.spoken))) : 0;
    const notes = Array.isArray(r.notes)
      ? r.notes.filter((n): n is { at: string; text: string } => isRecord(n) && isDate(n.at) && typeof n.text === 'string' && Boolean(n.text.trim())).map((n) => ({ at: n.at, text: n.text.slice(0, MAX_TEXT) })).slice(0, 50)
      : [];
    out.push({
      id: r.id.slice(0, 40),
      at: r.at,
      intent,
      kind: cut(r.kind, 40),
      sees: cut(r.sees),
      feels: cut(r.feels),
      decree: cut(r.decree),
      capacity: cap,
      stage,
      spoken,
      ...(isDate(r.bloomedAt) ? { bloomedAt: r.bloomedAt } : {}),
      notes,
    });
  }
  return out.slice(0, MAX_SEEDS);
}

export function plant(garden: Seed[], s: Omit<Seed, 'at' | 'stage' | 'spoken' | 'notes'>, now: Date): Seed[] {
  if (!s.intent.trim()) return garden;
  return [{ ...s, intent: s.intent.trim().slice(0, MAX_TEXT), at: now.toISOString(), stage: 'seed' as Stage, spoken: 0, notes: [] }, ...garden].slice(0, MAX_SEEDS);
}

export function grow(garden: Seed[], id: string, now: Date): Seed[] {
  return garden.map((s) => {
    if (s.id !== id || s.stage === 'bloom') return s;
    const next: Stage = s.stage === 'seed' ? 'sprout' : 'bloom';
    return next === 'bloom' ? { ...s, stage: next, bloomedAt: now.toISOString() } : { ...s, stage: next };
  });
}

export const speak = (garden: Seed[], id: string): Seed[] => garden.map((s) => (s.id === id ? { ...s, spoken: Math.min(9999, s.spoken + 1) } : s));

export function addNote(garden: Seed[], id: string, text: string, now: Date): Seed[] {
  const t = text.trim();
  if (!t) return garden;
  return garden.map((s) => (s.id === id ? { ...s, notes: [{ at: now.toISOString(), text: t.slice(0, MAX_TEXT) }, ...s.notes].slice(0, 50) } : s));
}

export const uproot = (garden: Seed[], id: string): Seed[] => garden.filter((s) => s.id !== id);

export function daysSince(iso: string, now: Date): number {
  return Math.max(0, Math.floor((now.getTime() - Date.parse(iso)) / 86400000));
}

export function counts(garden: Seed[]): Record<Stage, number> {
  const out: Record<Stage, number> = { seed: 0, sprout: 0, bloom: 0 };
  for (const s of garden) out[s.stage] += 1;
  return out;
}
