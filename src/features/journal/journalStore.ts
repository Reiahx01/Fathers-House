/**
 * Journal data: validated, size-limited, saved in the visitor's browser first. Pure: unit tested.
 * Entries written while signed in carry the account id (`u`) and whether the account has them yet (`s`).
 * Entries without `u` were written signed out and stay on this device unless the person chooses to add them.
 */

import type { Store } from '../../core/storage';
import { isRecord } from '../../core/guards';

export const JOURNAL_KEY = 'journal';
export const MAX_ENTRY_CHARS = 5000;
export const MAX_ENTRIES = 1000;

export interface JournalEntry {
  /** time saved (ms since epoch) */
  t: number;
  /** the prompt */
  q: string;
  /** what they wrote */
  a: string;
  /** where it came from (a practice title, or "Journal") */
  from: string;
  stage: number;
  /** account it belongs to (absent: written signed out, this device only) */
  u?: string;
  /** true once the account has it */
  s?: boolean;
}

function isEntry(e: unknown): e is JournalEntry {
  return isRecord(e) && typeof e.t === 'number' && Number.isFinite(e.t) && typeof e.q === 'string' && typeof e.a === 'string';
}

function normalise(e: JournalEntry): JournalEntry {
  const out: JournalEntry = { t: e.t, q: e.q, a: e.a, from: typeof e.from === 'string' ? e.from : '', stage: Number(e.stage) || 0 };
  if (typeof e.u === 'string' && e.u) {
    out.u = e.u;
    out.s = e.s === true;
  }
  return out;
}

/** Every entry on this device (all accounts). Use visibleEntries() for what to show. */
export function readEntries(store: Store): JournalEntry[] {
  const raw = store.get(JOURNAL_KEY);
  return Array.isArray(raw) ? raw.filter(isEntry).map(normalise) : [];
}

export function writeEntries(store: Store, entries: readonly JournalEntry[]): boolean {
  return store.set(JOURNAL_KEY, entries.slice(-MAX_ENTRIES));
}

export interface NewEntry {
  prompt: string;
  answer: string;
  source: string;
  stage: number;
}

/** Add an entry (owned by `owner` when signed in). Empty answers are ignored. */
export function addEntry(
  store: Store,
  input: NewEntry,
  now: () => number = Date.now,
  owner?: string,
): { ok: boolean; entries: JournalEntry[] } {
  const a = String(input.answer).trim().slice(0, MAX_ENTRY_CHARS);
  const current = readEntries(store);
  if (!a) return { ok: false, entries: current };
  const entry: JournalEntry = { t: now(), q: String(input.prompt), a, from: String(input.source), stage: Number(input.stage) || 0 };
  if (owner) {
    entry.u = owner;
    entry.s = false;
  }
  const entries = [...current, entry].slice(-MAX_ENTRIES);
  return { ok: store.set(JOURNAL_KEY, entries), entries };
}

/** Identity of an entry across devices. */
export function entryKey(e: Pick<JournalEntry, 't' | 'q'>): string {
  return `${e.t}|${e.q}`;
}

/** What to show: entries written signed out on this device, plus the signed-in person's own. */
export function visibleEntries(all: readonly JournalEntry[], userId?: string): JournalEntry[] {
  return all.filter((e) => !e.u || e.u === userId);
}

/** Entries written signed out on this device. */
export function deviceOnly(all: readonly JournalEntry[]): JournalEntry[] {
  return all.filter((e) => !e.u);
}

/** The person said yes: their device-only entries now belong to the account (not yet uploaded). */
export function claimDeviceEntries(all: readonly JournalEntry[], userId: string): JournalEntry[] {
  return all.map((e) => (e.u ? e : { ...e, u: userId, s: false }));
}

/** Entries the account doesn't have yet. */
export function pendingFor(all: readonly JournalEntry[], userId: string): JournalEntry[] {
  return all.filter((e) => e.u === userId && !e.s);
}

/** After signing out: remove that account's copies (they're safe in the account); keep device-only ones. */
export function dropAccount(all: readonly JournalEntry[], userId: string): JournalEntry[] {
  return all.filter((e) => e.u !== userId);
}

/** Merge a sync: mark uploaded entries, add ones from other devices (no duplicates), oldest first. */
export function applySync(
  all: readonly JournalEntry[],
  userId: string,
  uploaded: readonly string[],
  remote: readonly Omit<JournalEntry, 'u' | 's'>[],
): JournalEntry[] {
  const done = new Set(uploaded);
  const out = all.map((e) => (e.u === userId && done.has(entryKey(e)) ? { ...e, s: true } : e));
  const mine = new Map<string, number>();
  out.forEach((e, i) => {
    if (e.u === userId) mine.set(entryKey(e), i);
  });
  for (const r of remote) {
    const k = entryKey(r);
    const at = mine.get(k);
    if (at !== undefined) {
      const e = out[at];
      if (e) out[at] = { ...e, s: true };
    } else {
      out.push({ t: r.t, q: r.q, a: r.a, from: r.from, stage: r.stage, u: userId, s: true });
      mine.set(k, out.length - 1);
    }
  }
  return out.sort((x, y) => x.t - y.t).slice(-MAX_ENTRIES);
}

/** Plain-text export for the "Download my journal" button. */
export function journalToText(entries: readonly JournalEntry[], title: string, formatDate: (t: number) => string = (t) => new Date(t).toLocaleString()): string {
  const body = entries.map((e) => `${formatDate(e.t)} · ${e.from}\n${e.q}\n${e.a}\n`).join('\n');
  return `${title}\n\n${body}`;
}
