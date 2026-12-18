/**
 * Soft background music for timed practices ("By the Waters", 528 Hz).
 * One shared player for the whole site: timers ask for it with acquire() and give it back with the
 * returned release(). It fades in, loops seamlessly (two copies cross-fade on an equal-power curve,
 * starting before the track's own fade-out so the level doesn't dip at the seam), and fades out when the last timer stops. Gain runs through Web Audio so the level is
 * soft and adjustable everywhere (iPhones ignore an <audio> element's volume). If the browser has
 * no Web Audio, it simply stays silent. Nothing is downloaded until a timer first starts.
 */

const SRC = './audio/by-the-waters-528hz.mp3';
/** Starts before the track's own ~9 s fade-out; equal-power keeps the seam within ~3 dB. */
export const CROSSFADE_S = 12;
const FADE_IN_S = 4;
const FADE_OUT_S = 4;
/** Top of the volume slider, as a gain on a track that is already quiet (about -25 dBFS). */
const MAX_GAIN = 0.8;

export interface MusicPrefs {
  enabled: boolean;
  /** 0..1 position of the volume slider. */
  volume: number;
}

export interface MusicState extends MusicPrefs {
  /** A timer is holding the music right now. */
  active: boolean;
  supported: boolean;
}

export const DEFAULT_MUSIC_PREFS: MusicPrefs = { enabled: true, volume: 0.4 };

interface Voice {
  el: HTMLAudioElement;
  gain: GainNode;
}

type AudioCtor = new () => AudioContext;

function audioCtor(): AudioCtor | undefined {
  const g = globalThis as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor };
  return g.AudioContext ?? g.webkitAudioContext;
}

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let voices: Voice[] = [];
let cur = 0;
let playing = false;
let crossing = false;
let watch: ReturnType<typeof setInterval> | null = null;
let stopTimer: ReturnType<typeof setTimeout> | null = null;
let prefs: MusicPrefs = { ...DEFAULT_MUSIC_PREFS };
const holders = new Set<symbol>();
const listeners = new Set<() => void>();

function compute(): MusicState {
  return { ...prefs, active: holders.size > 0, supported: Boolean(audioCtor()) };
}

/** Cached so React's useSyncExternalStore gets the same object until something changes. */
let snapshot: MusicState = compute();

function emit() {
  snapshot = compute();
  for (const fn of listeners) fn();
}

function ramp(param: AudioParam, to: number, seconds: number) {
  if (!ctx) return;
  const now = ctx.currentTime;
  param.cancelScheduledValues(now);
  param.setValueAtTime(param.value, now);
  param.linearRampToValueAtTime(to, now + Math.max(0.05, seconds));
}

/** Equal-power fade curve (cos/sin), so two uncorrelated voices keep a steady loudness. */
export function equalPowerCurve(steps: number, fadeIn: boolean): Float32Array {
  const out = new Float32Array(Math.max(2, steps));
  for (let i = 0; i < out.length; i++) {
    const x = (i / (out.length - 1)) * (Math.PI / 2);
    out[i] = fadeIn ? Math.sin(x) : Math.cos(x);
  }
  return out;
}

function curve(param: AudioParam, fadeIn: boolean, seconds: number) {
  if (!ctx) return;
  const now = ctx.currentTime;
  param.cancelScheduledValues(now);
  try {
    param.setValueCurveAtTime(equalPowerCurve(64, fadeIn), now, seconds);
  } catch {
    ramp(param, fadeIn ? 1 : 0, seconds);
  }
}

function target(): number {
  return prefs.enabled ? Math.min(1, Math.max(0, prefs.volume)) * MAX_GAIN : 0;
}

/** Build the player. Must first run inside a tap (browsers only allow audio after one). */
function ensure(): boolean {
  if (ctx && master && voices.length === 2) return true;
  const Ctor = audioCtor();
  if (!Ctor) return false;
  try {
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    voices = [0, 1].map(() => {
      const el = new Audio();
      el.preload = 'auto';
      el.src = SRC;
      const gain = ctx!.createGain();
      gain.gain.value = 0;
      ctx!.createMediaElementSource(el).connect(gain).connect(master!);
      return { el, gain };
    });
    return true;
  } catch {
    ctx = null;
    master = null;
    voices = [];
    return false;
  }
}

function startVoice(i: number, fadeSeconds: number, crossfade = false) {
  const v = voices[i];
  if (!v) return;
  try {
    v.el.currentTime = 0;
  } catch {
    /* not loaded yet: it starts from 0 anyway */
  }
  if (crossfade) curve(v.gain.gain, true, fadeSeconds);
  else ramp(v.gain.gain, 1, fadeSeconds);
  void v.el.play().catch(() => undefined);
}

function tick() {
  const v = voices[cur];
  if (!v || crossing || !playing) return;
  const d = v.el.duration;
  if (!Number.isFinite(d) || d <= CROSSFADE_S * 2) return;
  if (v.el.currentTime >= d - CROSSFADE_S) {
    crossing = true;
    const old = v;
    curve(old.gain.gain, false, CROSSFADE_S);
    cur = 1 - cur;
    startVoice(cur, CROSSFADE_S, true);
    setTimeout(() => {
      old.el.pause();
      crossing = false;
    }, CROSSFADE_S * 1000 + 250);
  }
}

function play() {
  if (!ensure() || !ctx || !master) return;
  if (stopTimer) {
    clearTimeout(stopTimer);
    stopTimer = null;
  }
  if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
  ramp(master.gain, target(), FADE_IN_S);
  if (!playing) {
    playing = true;
    crossing = false;
    for (const v of voices) v.gain.gain.value = 0;
    startVoice(cur, 0.5);
    watch = setInterval(tick, 250);
  }
}

function stop() {
  if (!master || !playing) return;
  ramp(master.gain, 0, FADE_OUT_S);
  if (stopTimer) clearTimeout(stopTimer);
  stopTimer = setTimeout(() => {
    stopTimer = null;
    if (holders.size && prefs.enabled) return;
    for (const v of voices) v.el.pause();
    if (watch) clearInterval(watch);
    watch = null;
    playing = false;
    crossing = false;
  }, FADE_OUT_S * 1000 + 150);
}

export const music = {
  /** Start (or keep) the music for a timer. Call from a tap. Returns release(). */
  acquire(): () => void {
    const id = Symbol('music');
    holders.add(id);
    if (prefs.enabled) play();
    emit();
    return () => {
      if (!holders.delete(id)) return;
      if (!holders.size) stop();
      emit();
    };
  },
  setPrefs(next: MusicPrefs) {
    const wasOn = prefs.enabled;
    prefs = { enabled: next.enabled, volume: Math.min(1, Math.max(0, next.volume)) };
    if (holders.size) {
      if (prefs.enabled && !wasOn) play();
      else if (!prefs.enabled && wasOn) stop();
      else if (master && playing) ramp(master.gain, target(), 0.4);
    }
    emit();
  },
  state(): MusicState {
    return snapshot;
  },
  subscribe(fn: () => void): () => void {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};
