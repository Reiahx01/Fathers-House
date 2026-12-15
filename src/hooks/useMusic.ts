/** Background-music state for components, with the visitor's choice (on/off, volume) saved on the device. */

import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { useStoredState } from './useStoredState';
import { DEFAULT_MUSIC_PREFS, music, type MusicPrefs } from '../core/music';

export function parseMusicPrefs(raw: unknown): MusicPrefs {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_MUSIC_PREFS };
  const r = raw as Record<string, unknown>;
  const volume = typeof r.volume === 'number' && Number.isFinite(r.volume) ? Math.min(1, Math.max(0, r.volume)) : DEFAULT_MUSIC_PREFS.volume;
  const enabled = typeof r.enabled === 'boolean' ? r.enabled : DEFAULT_MUSIC_PREFS.enabled;
  return { enabled, volume };
}

/** Load the saved choice into the player once, near the top of the app. */
export function useMusicPrefsSync() {
  const [saved] = useStoredState('music:prefs', parseMusicPrefs);
  useEffect(() => {
    music.setPrefs(saved);
  }, [saved]);
}

export function useMusic() {
  const state = useSyncExternalStore(music.subscribe, music.state, music.state);
  const [, save] = useStoredState('music:prefs', parseMusicPrefs);
  const set = useCallback(
    (next: MusicPrefs) => {
      music.setPrefs(next);
      save(next);
    },
    [save],
  );
  return { state, set };
}
