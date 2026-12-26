/** A real-time countdown for the storybook's 30-second practices (a timer, so it runs even with reduced motion). */

import { useEffect, useRef, useState } from 'react';

export function useFlightTimer(ms: number): { running: boolean; elapsed: number; done: boolean; start: () => void } {
  const [state, setState] = useState({ running: false, elapsed: 0, done: false });
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
    },
    [],
  );
  const start = () => {
    if (timer.current) clearInterval(timer.current);
    const t0 = Date.now();
    setState({ running: true, elapsed: 0, done: false });
    timer.current = setInterval(() => {
      const el = Date.now() - t0;
      if (el >= ms) {
        if (timer.current) clearInterval(timer.current);
        timer.current = null;
        setState({ running: false, elapsed: ms, done: true });
      } else setState({ running: true, elapsed: el, done: false });
    }, 250);
  };
  return { ...state, start };
}
