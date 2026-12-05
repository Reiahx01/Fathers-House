/** A soft end-of-timer tone. The audio context is created on a user tap (browser rule). */

export function createTone() {
  let ctx = null;
  return {
    unlock() {
      try {
        ctx = ctx || new (globalThis.AudioContext || globalThis.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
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
