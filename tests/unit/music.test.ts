import { describe, expect, it } from 'vitest';
import { CROSSFADE_S, DEFAULT_MUSIC_PREFS, equalPowerCurve, music } from '../../src/core/music';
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

  it('cross-fades on an equal-power curve that starts before the track fades', () => {
    const up = equalPowerCurve(64, true);
    const down = equalPowerCurve(64, false);
    expect(up[0]).toBe(0);
    expect(up[63]).toBeCloseTo(1);
    expect(down[63]).toBeCloseTo(0);
    for (let i = 0; i < 64; i++) expect(up[i]! ** 2 + down[i]! ** 2).toBeCloseTo(1);
    expect(CROSSFADE_S).toBeGreaterThanOrEqual(10);
  });
});
