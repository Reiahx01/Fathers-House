/**
 * Audio-only pronunciation: the browser's own speech voice reads a respelling (no files, no player).
 * If the browser has no speech voice, only the written respelling shows.
 */

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useLabel } from './MembersContext';

export interface SayEntry {
  respell: string;
  speak: string;
}

/** Respellings for the current wing, keyed by entry title. */
export const SayContext = createContext<Record<string, SayEntry> | null>(null);
export const useSayFor = (title: string): SayEntry | undefined => useContext(SayContext)?.[title];

type UtterCtor = new (text: string) => { rate: number; pitch?: number; volume?: number; lang: string; voice?: unknown; onend: (() => void) | null; onerror: (() => void) | null };

type Voice = { lang: string; name: string; localService?: boolean };
type Synth = { speak(u: unknown): void; cancel(): void; speaking: boolean; getVoices?: () => Voice[] };

function speech(): { synth: Synth; Utter: UtterCtor } | null {
  const g = globalThis as unknown as { speechSynthesis?: Synth; SpeechSynthesisUtterance?: UtterCtor };
  return g.speechSynthesis && g.SpeechSynthesisUtterance ? { synth: g.speechSynthesis, Utter: g.SpeechSynthesisUtterance } : null;
}

/**
 * A soft English voice. Prefers natural/neural female voices (Edge "Aria"/"Jenny", Apple "Samantha",
 * Chrome "Google US English", Windows "Zira"), then any female-sounding English voice, then any English voice.
 */
const SOFT = [/aria/i, /jenny/i, /ava/i, /emma/i, /samantha/i, /google us english/i, /zira/i, /susan/i, /hazel/i, /female/i, /victoria/i, /karen/i, /moira/i, /tessa/i];

export function pickVoice(all: Voice[]): Voice | undefined {
  const en = all.filter((v) => /^en(-|_|$)/i.test(v.lang));
  for (const re of SOFT) {
    const natural = en.find((v) => re.test(v.name) && /natural|neural|online/i.test(v.name));
    if (natural) return natural;
    const hit = en.find((v) => re.test(v.name));
    if (hit) return hit;
  }
  return en.find((v) => /en-us/i.test(v.lang)) ?? en[0];
}

function englishVoice(synth: Synth): Voice | undefined {
  return pickVoice(synth.getVoices?.() ?? []);
}

export function SpeakButton({ term, say }: { term: string; say: SayEntry }) {
  const t = useLabel();
  const [playing, setPlaying] = useState(false);
  const sp = speech();
  // Hold the utterance so the browser can't drop it mid-word (a known Chrome quirk).
  const current = useRef<unknown>(null);
  // Stop speaking only when this button leaves the page, never on re-render.
  useEffect(
    () => () => {
      if (current.current) speech()?.synth.cancel();
    },
    [],
  );
  const toggle = () => {
    if (!sp) return;
    if (playing) {
      sp.synth.cancel();
      current.current = null;
      setPlaying(false);
      return;
    }
    if (sp.synth.speaking) sp.synth.cancel();
    const u = new sp.Utter(say.speak);
    u.rate = 0.85;
    u.pitch = 1;
    u.volume = 0.9;
    u.lang = 'en-US';
    const voice = englishVoice(sp.synth);
    if (voice) u.voice = voice;
    const done = () => {
      if (current.current === u) current.current = null;
      setPlaying(false);
    };
    u.onend = done;
    u.onerror = done;
    current.current = u;
    setPlaying(true);
    sp.synth.speak(u);
  };
  return (
    <p className="say m-say">
      {sp ? (
        <button className="say-btn" type="button" aria-pressed={playing} aria-label={t('say_label', { term })} onClick={toggle}>
          <span aria-hidden="true">{playing ? '■' : '🔊'}</span>
          <span className="say-text">{playing ? t('say_stop') : t('say_hear')}</span>
        </button>
      ) : null}
      <span className="say-respell">
        <span className="sr-only">{t('say_respell')}: </span>
        {say.respell}
      </span>
      {sp ? null : <span className="small">{t('say_none')}</span>}
    </p>
  );
}
