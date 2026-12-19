/**
 * Members Seven Spirits page helpers: the saved encounter log (met / baptized / a note per Spirit),
 * the first-week plans, the colour aura around you, and the step lists for the guided runs.
 * Pure (no React, no DOM): unit tested in tests/unit/seven-spirits-members.test.ts.
 */

import { isRecord } from '../core/guards';
import { template } from '../core/format';

export interface SpiritEntry {
  met: boolean;
  baptized: boolean;
  note: string;
}

export type SpiritLog = Record<string, SpiritEntry>;

export const MAX_NOTE = 2000;
export const EMPTY_ENTRY: SpiritEntry = { met: false, baptized: false, note: '' };

/** The saved log, cleaned: only known Spirit ids, junk fields dropped, notes capped. */
export function parseSpiritLog(raw: unknown, ids: readonly string[]): SpiritLog {
  const out: SpiritLog = {};
  if (!isRecord(raw)) return out;
  for (const id of ids) {
    const r = raw[id];
    if (!isRecord(r)) continue;
    out[id] = { met: r.met === true, baptized: r.baptized === true, note: typeof r.note === 'string' ? r.note.slice(0, MAX_NOTE) : '' };
  }
  return out;
}

export const entryOf = (log: SpiritLog, id: string): SpiritEntry => log[id] ?? EMPTY_ENTRY;

/** A new log with one Spirit's entry changed (the note stays capped). */
export function updateEntry(log: SpiritLog, id: string, patch: Partial<SpiritEntry>): SpiritLog {
  const next = { ...entryOf(log, id), ...patch };
  return { ...log, [id]: { ...next, note: next.note.slice(0, MAX_NOTE) } };
}

/** Mark several Spirits as met at once (a pair met together). */
export function markMet(log: SpiritLog, ids: readonly string[]): SpiritLog {
  return ids.reduce((acc, id) => updateEntry(acc, id, { met: true }), log);
}

export function countWhere(log: SpiritLog, ids: readonly string[], key: 'met' | 'baptized'): number {
  return ids.filter((id) => log[id]?.[key] === true).length;
}

/** Engaged = met or baptized: its colour starts to show around you. */
export const isEngaged = (log: SpiritLog, id: string): boolean => log[id]?.met === true || log[id]?.baptized === true;

/** All seven baptized: the colours recombine into white. */
export const isWhite = (log: SpiritLog, ids: readonly string[]): boolean => ids.length > 0 && ids.every((id) => log[id]?.baptized === true);

/** The first Spirit (in order) not yet met, if any. */
export const nextToMeet = (log: SpiritLog, ids: readonly string[]): string | undefined => ids.find((id) => log[id]?.met !== true);

/** A conic-gradient of equal slices, one per colour; '' when there are none. */
export function auraGradient(colors: readonly string[]): string {
  if (!colors.length) return '';
  const step = 360 / colors.length;
  const stops = colors.map((c, i) => `${c} ${+(i * step).toFixed(2)}deg ${+((i + 1) * step).toFixed(2)}deg`);
  return `conic-gradient(${stops.join(', ')})`;
}

export type PlanMode = 'one' | 'pairs';

/**
 * Seven days of meetings. 'one': one Spirit per day. 'pairs' (his first week): a team of one gets
 * one day, a pair gets two days together.
 */
export function weekPlan(teams: readonly (readonly string[])[], mode: PlanMode): string[][] {
  if (mode === 'one') return teams.flat().map((id) => [id]);
  const out: string[][] = [];
  for (const team of teams) for (let k = 0; k < Math.max(1, team.length); k++) out.push([...team]);
  return out;
}

/** The team (pair, or the Lord alone) a Spirit belongs to. */
export function teamOf(teams: readonly (readonly string[])[], id: string): string[] {
  const t = teams.find((x) => x.includes(id));
  return t ? [...t] : [id];
}

/** A saved choice that must be one of the allowed values. */
export function parseChoice<T extends string>(raw: unknown, allowed: readonly T[], fallback: T): T {
  return typeof raw === 'string' && (allowed as readonly string[]).includes(raw) ? (raw as T) : fallback;
}

/** A saved number of minutes that must be one of the offered options. */
export function parseMinutes(raw: unknown, options: readonly number[], fallback: number): number {
  return typeof raw === 'number' && options.includes(raw) ? raw : (options[0] ?? fallback);
}

export interface RunStep {
  text: string;
  /** The Spirit this step is with, if any. */
  id?: string;
}

/** A guided run: the steps before, one step per Spirit in order ({name} filled), then the steps after. */
export function runSteps(run: { before: readonly string[]; each: string; after: readonly string[] }, spirits: readonly { id: string; call: string }[]): RunStep[] {
  return [
    ...run.before.map((text) => ({ text })),
    ...spirits.map((s) => ({ text: template(run.each, { name: s.call }), id: s.id })),
    ...run.after.map((text) => ({ text })),
  ];
}

/** Spirit ids reached so far in a run (steps 0..i). */
export function litThrough(steps: readonly RunStep[], i: number): string[] {
  return steps.slice(0, Math.max(0, i + 1)).flatMap((s) => (s.id ? [s.id] : []));
}
