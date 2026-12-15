/**
 * A countdown that chimes when it ends. Pressing start also unlocks sound (browsers only allow audio
 * after a tap), so the end tone always plays, and fades in the soft background music while it runs.
 * Use this for every timer.
 */

import { useCallback, useEffect, useRef } from 'react';
import { useCountdown } from './useCountdown';
import { useTone } from './useTone';
import { music } from '../core/music';

export function useChimeTimer(totalSeconds: number, onDone?: () => void) {
  const tone = useTone();
  const release = useRef<(() => void) | null>(null);
  const stopMusic = useCallback(() => {
    release.current?.();
    release.current = null;
  }, []);
  const cd = useCountdown(totalSeconds, () => {
    tone.play();
    stopMusic();
    onDone?.();
  });
  const { toggle: rawToggle, running } = cd;
  const toggle = useCallback(() => {
    tone.unlock();
    if (running) stopMusic();
    else if (!release.current) release.current = music.acquire();
    rawToggle();
  }, [tone, rawToggle, running, stopMusic]);
  useEffect(() => stopMusic, [stopMusic]);
  return { ...cd, toggle };
}
