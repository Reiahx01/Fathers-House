/** React wrapper around the timestamp countdown: re-renders a few times a second while running. */

import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { createCountdown } from '../features/practices/timer';

const TICK_MS = 250;

export function useCountdown(totalSeconds: number, onDone: () => void) {
  const [cd] = useState(() => createCountdown(totalSeconds));
  const [, tick] = useReducer((n: number) => n + 1, 0);
  const [running, setRunning] = useState(false);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      tick();
      if (cd.done()) {
        setRunning(false);
        done.current();
      }
    }, TICK_MS);
    return () => clearInterval(id);
  }, [running, cd]);

  const toggle = useCallback(() => {
    if (cd.running) {
      cd.pause();
      setRunning(false);
    } else {
      cd.start();
      setRunning(true);
    }
    tick();
  }, [cd]);

  return { remaining: cd.remainingSeconds(), progress: cd.progress(), running, started: cd.started, toggle };
}
