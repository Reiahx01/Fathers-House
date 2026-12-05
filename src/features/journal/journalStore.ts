/** Journal data: validated, size-limited, kept in the visitor's browser only. Pure: unit tested. */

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
}

function isEntry(e: unknown): e is JournalEntry {
  return isRecord(e) && typeof e.t === 'number' && Number.isFinite(e.t) && typeof e.q === 'string' && typeof e.a === 'string';
}

function normalise(e: JournalEntry): JournalEntry {
  return { t: e.t, q: e.q, a: e.a, from: typeof e.from === 'string' ? e.from : '', stage: Number(e.stage) || 0 };
}

export function readEntries(store: Store): JournalEntry[] {
  const raw = store.get(JOURNAL_KEY);
  return Array.isArray(raw) ? raw.filter(isEntry).map(normalise) : [];
}

export interface NewEntry {
  prompt: string;
  answer: string;
  source: string;
  stage: number;
}

/** Add an entry. Empty answers are ignored. */
export function addEntry(store: Store, input: NewEntry, now: () => number = Date.now): { ok: boolean; entries: JournalEntry[] } {
  const a = String(input.answer).trim().slice(0, MAX_ENTRY_CHARS);
  const current = readEntries(store);
  if (!a) return { ok: false, entries: current };
  const entry: JournalEntry = { t: now(), q: String(input.prompt), a, from: String(input.source), stage: Number(input.stage) || 0 };
  const entries = [...current, entry].slice(-MAX_ENTRIES);
  return { ok: store.set(JOURNAL_KEY, entries), entries };
}

/** Plain-text export for the "Download my journal" button. */
export function journalToText(entries: readonly JournalEntry[], title: string, formatDate: (t: number) => string = (t) => new Date(t).toLocaleString()): string {
  const body = entries.map((e) => `${formatDate(e.t)} · ${e.from}\n${e.q}\n${e.a}\n`).join('\n');
  return `${title}\n\n${body}`;
}
