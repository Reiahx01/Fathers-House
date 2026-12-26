/**
 * Syncs the signed-in person's journal with their account: uploads entries the account doesn't have,
 * then downloads entries written on their other devices. Row-level security means the database only
 * ever accepts or returns this person's own rows.
 */

import { getDb } from '../../account/client';
import { isRecord } from '../../core/guards';
import { entryKey, MAX_ENTRY_CHARS, pendingFor, type JournalEntry } from './journalStore';

export interface SyncResult {
  uploaded: string[];
  remote: Omit<JournalEntry, 'u' | 's'>[];
  /** newest server time seen, to download only newer rows next time */
  cursor: string | null;
}

function toEntry(row: unknown): (Omit<JournalEntry, 'u' | 's'> & { created_at: string }) | null {
  if (!isRecord(row)) return null;
  const { t, q, a, src, stage, created_at } = row;
  if (typeof t !== 'number' || !Number.isFinite(t) || typeof q !== 'string' || typeof a !== 'string' || typeof created_at !== 'string') return null;
  return { t, q, a: a.slice(0, MAX_ENTRY_CHARS), from: typeof src === 'string' ? src : '', stage: Number(stage) || 0, created_at };
}

export async function syncJournal(userId: string, all: readonly JournalEntry[], since: string | null): Promise<SyncResult> {
  const db = await getDb();
  const pending = pendingFor(all, userId);
  if (pending.length) {
    const rows = pending.map((e) => ({ t: e.t, q: e.q, a: e.a, src: e.from, stage: e.stage }));
    // user_id is filled in by the database from the session; duplicates (same time + prompt) are skipped.
    const { error } = await db.from('journal_entries').upsert(rows, { onConflict: 'user_id,t,q', ignoreDuplicates: true });
    if (error) throw new Error(error.message);
  }
  const base = db.from('journal_entries').select('t,q,a,src,stage,created_at');
  const filtered = since ? base.gte('created_at', since) : base;
  const { data, error } = await filtered.order('created_at', { ascending: true }).limit(1000);
  if (error) throw new Error(error.message);
  const rows = (Array.isArray(data) ? data : []).map(toEntry).filter((r) => r !== null);
  const last = rows[rows.length - 1];
  return {
    uploaded: pending.map(entryKey),
    remote: rows.map(({ t, q, a, from, stage }) => ({ t, q, a, from, stage })),
    cursor: last ? last.created_at : since,
  };
}
