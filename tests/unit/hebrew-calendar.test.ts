import { describe, expect, it } from 'vitest';
import { hebrewOf, isLeap, monthDays, yearMonths } from '../../src/members/hebrewCalendar';

describe('hebrew calendar', () => {
  it('matches known dates', () => {
    expect(hebrewOf(2026, 9, 12)).toEqual({ year: 5787, month: 7, day: 1 }); // Rosh Hashanah
    expect(hebrewOf(2026, 9, 26)).toEqual({ year: 5787, month: 7, day: 15 }); // Sukkot
    expect(hebrewOf(2027, 8, 12)).toEqual({ year: 5787, month: 5, day: 9 }); // Tisha B'Av
    expect(hebrewOf(2027, 10, 2)).toEqual({ year: 5788, month: 7, day: 1 }); // Rosh Hashanah
    expect(hebrewOf(2027, 12, 25)).toEqual({ year: 5788, month: 9, day: 25 }); // Hanukkah
  });
  it('knows leap years and month lengths', () => {
    expect(isLeap(5787)).toBe(true);
    expect(isLeap(5788)).toBe(false);
    expect(hebrewOf(2027, 4, 22)).toEqual({ year: 5787, month: 1, day: 15 }); // Passover
    expect(isLeap(5790)).toBe(true);
    expect(yearMonths(5790)).toHaveLength(13);
    expect(monthDays(1, 5787)).toBe(30);
    expect(monthDays(2, 5787)).toBe(29);
    expect(monthDays(12, 5787)).toBe(30);
    expect(monthDays(13, 5787)).toBe(29);
  });
});
