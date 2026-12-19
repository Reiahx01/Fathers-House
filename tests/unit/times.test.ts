import { describe, expect, it } from 'vitest';
import { adarOf, dialAngle, feastStart, hourLabel, monthKey, partAt, upcomingFeasts } from '../../src/features/times/timeStore';
import { civilOf, rdOf } from '../../src/core/hebrewCalendar';

const parts = [18, 21, 0, 3, 6, 9, 12, 15].map((from, i) => ({ id: `p${i}`, from }));

describe('partAt', () => {
  it('finds the part, the minutes left and the next part', () => {
    expect(partAt(parts, 19, 15)).toMatchObject({ index: 0, left: 105 });
    expect(partAt(parts, 23, 59).part?.id).toBe('p1');
    expect(partAt(parts, 0, 0)).toMatchObject({ index: 2, left: 180 });
    expect(partAt(parts, 17, 30).next?.id).toBe('p0');
  });
  it('copes with no parts', () => {
    expect(partAt([], 5, 0).part).toBeUndefined();
  });
});

describe('labels and dial', () => {
  it('labels hours', () => {
    expect(hourLabel(0)).toBe('12 a.m.');
    expect(hourLabel(12)).toBe('12 p.m.');
    expect(hourLabel(18)).toBe('6 p.m.');
  });
  it('puts midnight at the top and noon at the bottom', () => {
    expect(dialAngle(0)).toBe(0);
    expect(dialAngle(12)).toBe(180);
    expect(dialAngle(6, 30)).toBeCloseTo(97.5);
  });
});

describe('feasts', () => {
  const dateOf = (rd: number) => civilOf(rd).join('-');
  it('places known feasts on the right civil dates', () => {
    // 5786: Rosh Hashanah 2025-09-23, Yom Kippur 2025-10-02, Passover (15 Nisan) 2026-04-02, Purim 2026-03-03.
    expect(dateOf(feastStart({ id: 'rh', month: 7, day: 1, days: 2 }, 5786)!)).toBe('2025-9-23');
    expect(dateOf(feastStart({ id: 'yk', month: 7, day: 10, days: 1 }, 5786)!)).toBe('2025-10-2');
    expect(dateOf(feastStart({ id: 'ub', month: 1, day: 15, days: 7 }, 5786)!)).toBe('2026-4-2');
    expect(dateOf(feastStart({ id: 'purim', month: 12, day: 14, days: 1 }, 5786)!)).toBe('2026-3-3');
  });
  it('moves Purim to Adar II in a leap year', () => {
    expect(adarOf(12, 5787)).toBe(13);
    expect(monthKey(12, 5787)).toBe('12L');
    expect(adarOf(12, 5786)).toBe(12);
    // 5787 is a leap year: Purim is 2027-03-23.
    expect(dateOf(feastStart({ id: 'purim', month: 12, day: 14, days: 1 }, 5787)!)).toBe('2027-3-23');
  });
  it('lists what is still to come, soonest first, including one already under way', () => {
    const feasts = [
      { id: 'han', month: 9, day: 25, days: 8 },
      { id: 'pass', month: 1, day: 14, days: 1 },
    ];
    // 2026-12-07 is the 3rd day of Hanukkah 5787 (it began 2026-12-05).
    const today = rdOf(2026, 12, 7);
    const list = upcomingFeasts(feasts, today, 5787, 3);
    expect(list[0]?.feast.id).toBe('han');
    expect(list[0]?.inDays).toBeLessThan(0);
    expect(list[1]?.feast.id).toBe('pass');
    expect(list.every((f) => f.end >= today)).toBe(true);
  });
});
