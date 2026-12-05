/**
 * Audio-only pronunciation: the browser's own speech voice reads a respelling (no files, no player).
 * If the browser has no speech voice, only the written respelling shows.
 */

import { createContext, useContext, useEffect, useState } from 'react';
import { useLabel } from './MembersContext';

export interface SayEntry {
  respell: string;
  speak: string;
}

/** Respellings for the current wing, keyed by entry title. */
export const SayContext = createContext<Record<string, SayEntry> | null>(null);
export const useSayFor = (title: string): SayEntry | undefined => useContext(SayContext)?.[title];

type Synth = { speak(u: unknown): void; cancel(): void; speaking: boolean };
type UtterCtor = new (text: string) => { rate: number; lang: string; onend: (() => void) | null; onerror: (() => void) | null };

function speech(): { synth: Synth; Utter: UtterCtor } | null {
  const g = globalThis as unknown as { speechSynthesis?: Synth; SpeechSynthesisUtterance?: UtterCtor };
  return g.speechSynthesis && g.SpeechSynthesisUtterance ? { synth: g.speechSynthesis, Utter: g.SpeechSynthesisUtterance } : null;
}

export function SpeakButton({ term, say }: { term: string; say: SayEntry }) {
  const t = useLabel();
  const [playing, setPlaying] = useState(false);
  const sp = speech();
  useEffect(() => () => sp?.synth.cancel(), [sp]);
  const toggle = () => {
    if (!sp) return;
    if (playing) {
      sp.synth.cancel();
      setPlaying(false);
      return;
    }
    sp.synth.cancel();
    const u = new sp.Utter(say.speak);
    u.rate = 0.8;
    u.lang = 'en-US';
    u.onend = () => setPlaying(false);
    u.onerror = () => setPlaying(false);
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
