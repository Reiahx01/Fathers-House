/**
 * Motion for the picture book. `useTween()` runs short frame-by-frame animations with
 * requestAnimationFrame and stops them when the page unmounts. With reduced motion on, a run
 * jumps straight to its end state; timers (`keepTime`) still count down in real time.
 */

import { useCallback, useEffect, useRef } from 'react';
import { easeOut } from './drawnStore';

export const reducedMotion = (): boolean =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** onFrame(eased, linear): both 0 … 1. */
export type Frame = (eased: number, linear: number) => void;

export interface RunOptions {
  /** A timer, not decoration: run in real time even with reduced motion. */
  keepTime?: boolean;
}

export function useTween(): (durationMs: number, onFrame: Frame, onDone?: () => void, opts?: RunOptions) => void {
  const raf = useRef<number | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (raf.current !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf.current);
    };
  }, []);
  return useCallback((durationMs: number, onFrame: Frame, onDone?: () => void, opts: RunOptions = {}) => {
    if (raf.current !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf.current);
    const instant = typeof requestAnimationFrame !== 'function' || (!opts.keepTime && reducedMotion());
    if (instant) {
      onFrame(1, 1);
      onDone?.();
      return;
    }
    let t0: number | null = null;
    const step = (ts: number) => {
      if (!alive.current) return;
      if (t0 === null) t0 = ts;
      const k = Math.min(1, (ts - t0) / Math.max(1, durationMs));
      onFrame(easeOut(k), k);
      if (k < 1) raf.current = requestAnimationFrame(step);
      else {
        raf.current = null;
        onDone?.();
      }
    };
    raf.current = requestAnimationFrame(step);
  }, []);
}

/** A delayed call that's cancelled when the page unmounts. */
export function useLater(): (ms: number, fn: () => void) => void {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);
  return useCallback((ms: number, fn: () => void) => {
    if (reducedMotion()) {
      fn();
      return;
    }
    timers.current.push(setTimeout(fn, ms));
  }, []);
}
