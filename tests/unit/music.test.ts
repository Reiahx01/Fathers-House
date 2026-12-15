import { describe, expect, it } from 'vitest';
import { DEFAULT_MUSIC_PREFS, music } from '../../src/core/music';
import { parseMusicPrefs } from '../../src/hooks/useMusic';

describe('background music', () => {
  it('reads saved prefs defensively', () => {
    expect(parseMusicPrefs(undefined)).toEqual(DEFAULT_MUSIC_PREFS);
    expect(parseMusicPrefs({ enabled: false, volume: 2 })).toEqual({ enabled: false, volume: 1 });
    expect(parseMusicPrefs({ enabled: 'yes', volume: Number.NaN })).toEqual(DEFAULT_MUSIC_PREFS);
  });

  it('tracks holders and stays silent without Web Audio', () => {
    const seen: boolean[] = [];
    const off = music.subscribe(() => seen.push(music.state().active));
    const a = music.acquire();
    const b = music.acquire();
    expect(music.state().active).toBe(true);
    a();
    a();
    expect(music.state().active).toBe(true);
    b();
    expect(music.state().active).toBe(false);
    expect(seen).toEqual([true, true, true, false]);
    off();
  });

  it('keeps the same snapshot until something changes', () => {
    const s = music.state();
    expect(music.state()).toBe(s);
    music.setPrefs({ enabled: true, volume: 0.5 });
    expect(music.state()).not.toBe(s);
    expect(music.state().volume).toBe(0.5);
  });
});
