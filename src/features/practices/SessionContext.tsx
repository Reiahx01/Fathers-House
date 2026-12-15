/** Starts and finishes practice sessions for the current stage; renders the session dialog. */

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react';
import { useApp } from '../../app/AppContext';
import { useStage } from '../../pages/StageContext';
import { useJournal } from '../journal/JournalContext';
import { useTone } from '../../hooks/useTone';
import { music } from '../../core/music';
import type { Practice, PracticeLength } from '../../content/types';
import { sessionReducer } from './sessionModel';
import { logPracticeDay } from './practiceDays';
import { SessionDialog } from './SessionDialog';

interface SessionApi {
  start(practice: Practice, length: PracticeLength): void;
}

const SessionContext = createContext<SessionApi | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const { store } = useApp();
  const stage = useStage();
  const journal = useJournal();
  const tone = useTone();
  const [state, dispatch] = useReducer(sessionReducer, null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const releaseMusic = useRef<(() => void) | null>(null);
  const isOpen = state !== null;

  const start = useCallback(
    (practice: Practice, length: PracticeLength) => {
      returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      tone.unlock();
      if (!releaseMusic.current) releaseMusic.current = music.acquire();
      dispatch({ type: 'start', practice, length });
    },
    [tone],
  );

  const finish = useCallback(
    (text: string) => {
      if (!state) return;
      logPracticeDay(store);
      if (text.trim()) journal.add({ prompt: state.practice.what_came, answer: text, source: state.practice.title, stage: stage.n });
      dispatch({ type: 'close' });
    },
    [state, store, journal, stage.n],
  );

  useEffect(() => {
    if (isOpen) return;
    releaseMusic.current?.();
    releaseMusic.current = null;
    returnFocus.current?.focus();
  }, [isOpen]);

  useEffect(
    () => () => {
      releaseMusic.current?.();
      releaseMusic.current = null;
    },
    [],
  );

  const api = useMemo(() => ({ start }), [start]);
  return (
    <SessionContext.Provider value={api}>
      {children}
      <SessionDialog state={state} dispatch={dispatch} onFinish={finish} tone={tone} stageSafety={stage.safety} />
    </SessionContext.Provider>
  );
}

export function useSession(): SessionApi {
  const api = useContext(SessionContext);
  if (!api) throw new Error('useSession must be used inside <SessionProvider>');
  return api;
}
