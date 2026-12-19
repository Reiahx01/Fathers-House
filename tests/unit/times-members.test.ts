import { describe, expect, it } from 'vitest';
import { freeHours, inWindow, mergeOffset, overlapHours, parseHours, parseWeek, unionPercent, watchFit, weekStart } from '../../src/members/timesStore';

describe('windows and free hours', () => {
  it('handles windows that wrap past midnight', () => {
    expect(inWindow(23, 22, 6)).toBe(true);
    expect(inWindow(3, 22, 6)).toBe(true);
    expect(inWindow(12, 22, 6)).toBe(false);
    expect(inWindow(5, 5, 5)).toBe(false);
  });
  it('marks hours outside sleep and work as free', () => {
    const free = freeHours([23, 7], [14, 0]);
    expect(free[8]).toBe(true);
    expect(free[15]).toBe(false);
    expect(free[3]).toBe(false);
    expect(free.filter(Boolean)).toHaveLength(7);
  });
  it('scores how much of each watch is free, and finds overlaps', () => {
    const free = freeHours([0, 8], [12, 21]);
    expect(watchFit(free, 9)).toBe(1);
    expect(watchFit(free, 6)).toBeCloseTo(1 / 3);
    expect(watchFit(free, 3)).toBe(0);
    expect(overlapHours(free)).toEqual([9]);
  });
});

describe('week of watches', () => {
  it('starts weeks on Monday', () => {
    expect(weekStart(new Date(2026, 11, 18))).toBe('2026-12-14');
    expect(weekStart(new Date(2026, 11, 14))).toBe('2026-12-14');
    expect(weekStart(new Date(2026, 11, 20))).toBe('2026-12-14');
  });
  it('keeps only this week', () => {
    expect(parseWeek({ week: '2026-12-14', done: { 3: true, 6: 'x' } }, '2026-12-14')).toEqual({ 3: true });
    expect(parseWeek({ week: '2026-12-07', done: { 3: true } }, '2026-12-14')).toEqual({});
    expect(parseWeek(null, '2026-12-14')).toEqual({});
  });
  it('parses saved hours', () => {
    expect(parseHours([22, 6], [0, 0])).toEqual([22, 6]);
    expect(parseHours([22, 30], [1, 2])).toEqual([1, 2]);
    expect(parseHours('x', [1, 2])).toEqual([1, 2]);
  });
});

describe('triunion', () => {
  it('merges the circles and counts up to 300%', () => {
    expect(mergeOffset(0, 70)).toBe(70);
    expect(mergeOffset(1, 70)).toBe(0);
    expect(mergeOffset(5, 70)).toBe(0);
    expect(unionPercent(0)).toBe(100);
    expect(unionPercent(1)).toBe(300);
  });
});
