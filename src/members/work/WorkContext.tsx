/**
 * One "Put it to work" dialog for the whole members area, plus the saved sessions.
 * Any page can start a session with open({ ctx, label, intent, aim }).
 */

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useStoredState } from '../../hooks/useStoredState';
import { addEntry, parseLog, removeEntry, type WorkEntry } from './workLog';
import { WorkDialog } from './WorkDialog';

export interface WorkRequest {
  /** Where it was started (e.g. "presence", "face:lion"); used to filter My sessions. */
  ctx: string;
  /** Short title shown in the dialog and the log. */
  label: string;
  /** The suggested intention (editable). */
  intent: string;
  /** Optional hint for the tongues step (e.g. "Pray in tongues out of the Lion dimension."). */
  aim?: string;
}

interface WorkApi {
  open(req: WorkRequest): void;
  log: WorkEntry[];
  remove(id: string): void;
}

const WorkContext = createContext<WorkApi | null>(null);

let counter = 0;
const newId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`;

export function WorkProvider({ children }: { children: ReactNode }) {
  const [log, setLog] = useStoredState('m:work:log', parseLog);
  const [req, setReq] = useState<WorkRequest | null>(null);
  const [openCount, setOpenCount] = useState(0);
  const open = useCallback((r: WorkRequest) => {
    setReq(r);
    setOpenCount((n) => n + 1);
  }, []);
  const remove = useCallback((id: string) => setLog(removeEntry(log, id)), [log, setLog]);
  const save = useCallback(
    (e: Omit<WorkEntry, 'id' | 'at'>) => {
      setLog(addEntry(log, e, new Date(), newId()));
    },
    [log, setLog],
  );
  const api = useMemo(() => ({ open, log, remove }), [open, log, remove]);
  return (
    <WorkContext.Provider value={api}>
      {children}
      <WorkDialog key={openCount} req={req} onClose={() => setReq(null)} onSave={save} />
    </WorkContext.Provider>
  );
}

export function useWork(): WorkApi {
  const api = useContext(WorkContext);
  if (!api) throw new Error('useWork must be used inside <WorkProvider>');
  return api;
}
