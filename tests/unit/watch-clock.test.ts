import { describe, expect, it } from 'vitest';
import { hourLabel, isFirstWatch, watchAt } from '../../src/members/watchClock';

const kinds = [
  { from: 6, name: 'fellowship' },
  { from: 9, name: 'repentance' },
  { from: 0, name: 'meditation' },
  { from: 3, name: 'spiritual' },
];

describe('watch clock', () => {
  it('finds the watch for a.m. and p.m. hours', () => {
    expect(watchAt(kinds, 19, 0).kind?.name).toBe('fellowship');
    expect(watchAt(kinds, 7, 30).kind?.name).toBe('fellowship');
    expect(watchAt(kinds, 23, 59).kind?.name).toBe('repentance');
    expect(watchAt(kinds, 0, 0).kind?.name).toBe('meditation');
    expect(watchAt(kinds, 14, 0).kind?.name).toBe('meditation');
    expect(watchAt(kinds, 5, 50).kind?.name).toBe('spiritual');
  });
  it('counts minutes left and the start hour', () => {
    expect(watchAt(kinds, 19, 15)).toMatchObject({ left: 105, start: 18 });
    expect(isFirstWatch(18)).toBe(true);
  });
  it('labels hours', () => {
    expect(hourLabel(0)).toBe('12 a.m.');
    expect(hourLabel(12)).toBe('12 p.m.');
    expect(hourLabel(18)).toBe('6 p.m.');
  });
});
