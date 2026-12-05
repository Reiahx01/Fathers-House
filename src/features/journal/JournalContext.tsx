/** One journal shared by the whole app, so practices (via "What came?") and the journal section stay in sync. */

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useApp } from '../../app/AppContext';
import { addEntry, readEntries, type JournalEntry, type NewEntry } from './journalStore';

export type SaveStatus = 'saved' | 'blocked' | null;

interface JournalApi {
  entries: readonly JournalEntry[];
  status: SaveStatus;
  add(entry: NewEntry): boolean;
}

const JournalContext = createContext<JournalApi | null>(null);

export function JournalProvider({ children }: { children: ReactNode }) {
  const { store } = useApp();
  const [entries, setEntries] = useState<JournalEntry[]>(() => readEntries(store));
  const [status, setStatus] = useState<SaveStatus>(null);
  const add = useCallback(
    (entry: NewEntry) => {
      const result = addEntry(store, entry);
      if (!entry.answer.trim()) return false;
      setEntries(result.entries);
      setStatus(result.ok ? 'saved' : 'blocked');
      return result.ok;
    },
    [store],
  );
  const api = useMemo(() => ({ entries, status, add }), [entries, status, add]);
  return <JournalContext.Provider value={api}>{children}</JournalContext.Provider>;
}

export function useJournal(): JournalApi {
  const api = useContext(JournalContext);
  if (!api) throw new Error('useJournal must be used inside <JournalProvider>');
  return api;
}
