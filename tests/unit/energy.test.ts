import { describe, expect, it } from 'vitest';
import { countFor, dayKey, fillOf, isTicked, setTick } from '../../src/members/energyStore';

describe('energy store', () => {
  const now = new Date(2026, 11, 18, 9);
  const day = dayKey(now);
  it('formats the local day', () => {
    expect(day).toBe('2026-12-18');
  });
  it('ticks, counts and clears per world', () => {
    let t = setTick({}, day, 'natural', 0, true, now);
    t = setTick(t, day, 'natural', 2, true, now);
    t = setTick(t, day, 'spirit', 0, true, now);
    expect(countFor(t, day, 'natural')).toBe(2);
    expect(isTicked(t, day, 'natural', 2)).toBe(true);
    t = setTick(t, day, 'natural', 2, false, now);
    expect(countFor(t, day, 'natural')).toBe(1);
    expect(countFor(t, day, 'astral')).toBe(0);
  });
  it('drops ticks older than two weeks and junk values', () => {
    const t = setTick({ '2026-11-01|natural|0': true, '2026-12-10|spirit|1': true, bad: false }, day, 'astral', 0, true, now);
    expect(Object.keys(t).sort()).toEqual(['2026-12-10|spirit|1', '2026-12-18|astral|0']);
  });
  it('clamps the fill', () => {
    expect(fillOf(3, 6)).toBe(0.5);
    expect(fillOf(9, 6)).toBe(1);
    expect(fillOf(1, 0)).toBe(0);
  });
});
