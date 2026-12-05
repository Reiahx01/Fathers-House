/** A soft end-of-timer tone. The audio context is created on a user tap (a browser rule). */

import { useMemo } from 'react';

export interface Tone {
  unlock(): void;
  play(): void;
}

type AudioCtor = new () => AudioContext;

export function createTone(): Tone {
  let ctx: AudioContext | null = null;
  return {
    unlock() {
      try {
        const g = globalThis as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor };
        const Ctor = g.AudioContext ?? g.webkitAudioContext;
        if (!Ctor) return;
        ctx = ctx ?? new Ctor();
        if (ctx.state === 'suspended') void ctx.resume();
      } catch {
        ctx = null;
      }
    },
    play() {
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = ctx.currentTime;
        osc.type = 'sine';
        osc.frequency.value = 432;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.4);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 3.3);
      } catch {
        /* sound is optional */
      }
    },
  };
}

export function useTone(): Tone {
  return useMemo(createTone, []);
}
