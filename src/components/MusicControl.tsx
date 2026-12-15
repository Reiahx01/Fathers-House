/** On/off and volume for the soft background music. Floating while a page timer runs; inline in session dialogs. */

import { useId } from 'react';
import { useApp } from '../app/AppContext';
import { useMusic } from '../hooks/useMusic';

export function MusicControl({ floating = false }: { floating?: boolean }) {
  const { site } = useApp();
  const ui = site.ui.music;
  const { state, set } = useMusic();
  const id = useId();
  if (!ui || !state.supported) return null;
  if (floating && !state.active) return null;
  return (
    <div className={`music-ctl${floating ? ' music-float' : ''}`} role="group" aria-label={ui.label}>
      <button
        type="button"
        className="ghost-sm music-toggle"
        aria-pressed={state.enabled}
        title={state.enabled ? ui.off : ui.on}
        onClick={() => set({ enabled: !state.enabled, volume: state.volume })}
      >
        <span aria-hidden="true">{state.enabled ? '🎵' : '🔇'} </span>
        {state.enabled ? ui.on_label : ui.off_label}
      </button>
      {state.enabled ? (
        <>
          <label className="sr-only" htmlFor={id}>
            {ui.volume}
          </label>
          <input
            id={id}
            className="music-vol"
            type="range"
            min={0}
            max={100}
            step={5}
            value={Math.round(state.volume * 100)}
            onChange={(e) => set({ enabled: state.enabled, volume: Number(e.target.value) / 100 })}
          />
        </>
      ) : null}
    </div>
  );
}
