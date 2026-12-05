/**
 * A countdown that chimes when it ends. Pressing start also unlocks sound (browsers only allow audio
 * after a tap), so the end tone always plays. Use this for every timer.
 */

import { useCallback } from 'react';
import { useCountdown } from './useCountdown';
import { useTone } from './useTone';

export function useChimeTimer(totalSeconds: number, onDone?: () => void) {
  const tone = useTone();
  const cd = useCountdown(totalSeconds, () => {
    tone.play();
    onDone?.();
  });
  const { toggle: rawToggle } = cd;
  const toggle = useCallback(() => {
    tone.unlock();
    rawToggle();
  }, [tone, rawToggle]);
  return { ...cd, toggle };
}
