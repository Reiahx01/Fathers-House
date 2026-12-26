/**
 * One journal shared by the whole app, so practices (via "What came?") and the journal section stay in sync.
 * Always saves on this device first. When someone is signed in, their entries also sync to their account
 * (in the background, retried when back online). Entries written signed out are only added to an account
 * after the person says yes (importOffer).
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useApp } from '../../app/AppContext';
import { useAccount } from '../../account/AccountContext';
import { isRecord } from '../../core/guards';
import {
  addEntry,
  applySync,
  claimDeviceEntries,
  deviceOnly,
  dropAccount,
  JOURNAL_KEY,
  readEntries,
  visibleEntries,
  writeEntries,
  type JournalEntry,
  type NewEntry,
} from './journalStore';

export type SaveStatus = 'saved' | 'blocked' | null;

export interface ImportOffer {
  count: number;
  accept(): Promise<void>;
  decline(): void;
}

interface JournalApi {
  entries: readonly JournalEntry[];
  status: SaveStatus;
  add(entry: NewEntry): boolean;
  importOffer?: ImportOffer;
}

const JournalContext = createContext<JournalApi | null>(null);

const CURSOR_KEY = 'journal:cursor';
const DECLINED_KEY = 'journal:import-declined';

export function JournalProvider({ children }: { children: ReactNode }) {
  const { store } = useApp();
  const { userId, onSignOut } = useAccount();
  const [all, setAll] = useState<JournalEntry[]>(() => readEntries(store));
  const [status, setStatus] = useState<SaveStatus>(null);
  const [declined, setDeclined] = useState(() => store.get(DECLINED_KEY));
  const syncing = useRef(false);
  const again = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const commit = useCallback(
    (next: JournalEntry[]) => {
      writeEntries(store, next);
      setAll(next);
    },
    [store],
  );

  const sync = useCallback(
    async (id: string) => {
      if (syncing.current) {
        again.current = true;
        return;
      }
      syncing.current = true;
      try {
        const saved = store.get(CURSOR_KEY);
        const since = isRecord(saved) && saved.u === id && typeof saved.c === 'string' ? saved.c : null;
        const { syncJournal } = await import('./journalSync');
        const result = await syncJournal(id, readEntries(store), since);
        commit(applySync(readEntries(store), id, result.uploaded, result.remote));
        if (result.cursor) store.set(CURSOR_KEY, { u: id, c: result.cursor });
      } catch {
        /* offline or signed out: entries stay marked as not uploaded and are retried later */
      } finally {
        syncing.current = false;
        if (again.current) {
          again.current = false;
          void sync(id);
        }
      }
    },
    [store, commit],
  );

  // While signed in: sync now, when back online, and when the tab is shown again.
  useEffect(() => {
    if (!userId) return;
    const run = () => void sync(userId);
    const onVisible = () => {
      if (document.visibilityState === 'visible') run();
    };
    run();
    window.addEventListener('online', run);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('online', run);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [userId, sync]);

  // After signing out: remove that account's copies here (or everything, for "clear this device").
  useEffect(
    () =>
      onSignOut((id, clearDevice) => {
        if (clearDevice) {
          store.remove(JOURNAL_KEY);
          store.remove(CURSOR_KEY);
          store.remove(DECLINED_KEY);
          setDeclined(undefined);
          setAll([]);
        } else {
          commit(dropAccount(readEntries(store), id));
        }
      }),
    [onSignOut, store, commit],
  );

  const add = useCallback(
    (entry: NewEntry) => {
      const result = addEntry(store, entry, Date.now, userId);
      if (!entry.answer.trim()) return false;
      setAll(result.entries);
      setStatus(result.ok ? 'saved' : 'blocked');
      if (userId) {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => void sync(userId), 1500);
      }
      return result.ok;
    },
    [store, userId, sync],
  );

  const waiting = userId && declined !== userId ? deviceOnly(all).length : 0;
  const importOffer = useMemo<ImportOffer | undefined>(() => {
    if (!userId || !waiting) return undefined;
    return {
      count: waiting,
      accept: async () => {
        commit(claimDeviceEntries(readEntries(store), userId));
        await sync(userId);
      },
      decline: () => {
        store.set(DECLINED_KEY, userId);
        setDeclined(userId);
      },
    };
  }, [userId, waiting, commit, store, sync]);

  const entries = useMemo(() => visibleEntries(all, userId), [all, userId]);
  const api = useMemo(() => ({ entries, status, add, importOffer }), [entries, status, add, importOffer]);
  return <JournalContext.Provider value={api}>{children}</JournalContext.Provider>;
}

export function useJournal(): JournalApi {
  const api = useContext(JournalContext);
  if (!api) throw new Error('useJournal must be used inside <JournalProvider>');
  return api;
}
