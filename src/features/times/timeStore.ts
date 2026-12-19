/** Times & seasons page helpers: the watches of the day and the feasts on the Hebrew calendar. Pure: unit tested. */

import { isLeap, yearMonths } from '../../core/hebrewCalendar';

export interface Part {
  id: string;
  /** Hour 0-23 the 3-hour part starts at. */
  from: number;
}

/** The part whose 3-hour window contains hour:minute, with minutes left and the next part. */
export function partAt<T extends Part>(parts: readonly T[], hour: number, minute: number): { part: T | undefined; index: number; left: number; next: T | undefined } {
  const h = ((hour % 24) + 24) % 24;
  const index = parts.findIndex((p) => (h - p.from + 24) % 24 < 3);
  const part = parts[index];
  if (!part) return { part: undefined, index: -1, left: 0, next: undefined };
  const off = (h - part.from + 24) % 24;
  return { part, index, left: (3 - off) * 60 - minute, next: parts[(index + 1) % parts.length] };
}

/** "6 p.m." style label for an hour 0-23 (midnight is 12 a.m.). */
export function hourLabel(h: number): string {
  const x = ((h % 24) + 24) % 24;
  const n = x % 12 === 0 ? 12 : x % 12;
  return `${n} ${x < 12 ? 'a.m.' : 'p.m.'}`;
}

/** Angle in degrees (0 = top, clockwise) of a time of day on a 24-hour dial with midnight at the top. */
export const dialAngle = (hour: number, minute = 0): number => (((hour + minute / 60) / 24) * 360) % 360;

/** The month number to use for month 12 ("Adar") in year y: Adar II (13) in a leap year. */
export const adarOf = (month: number, y: number): number => (month === 12 && isLeap(y) ? 13 : month);

/** Key into the month-names map: "12L" is Adar I in a leap year. */
export const monthKey = (m: number, y: number): string => (m === 12 && isLeap(y) ? '12L' : String(m));

export interface FeastDef {
  id: string;
  month: number;
  day: number;
  days: number;
}

/** R.D. of a feast's first day in Hebrew year y (Purim moves to Adar II in a leap year). */
export function feastStart(f: FeastDef, y: number): number | undefined {
  const m = adarOf(f.month, y);
  const span = yearMonths(y).find((s) => s.month === m);
  return span ? span.start + f.day - 1 : undefined;
}

export interface FeastDate<T> {
  feast: T;
  start: number;
  end: number;
  /** Days from today to the first day (0 = today, negative = it started already and is still on). */
  inDays: number;
  /** Hebrew year of this occurrence. */
  year: number;
}

/** The next `count` feasts that haven't ended yet, from Hebrew years y and y + 1, soonest first. */
export function upcomingFeasts<T extends FeastDef>(feasts: readonly T[], todayRd: number, y: number, count = 6): FeastDate<T>[] {
  const out: FeastDate<T>[] = [];
  for (const yy of [y, y + 1]) {
    for (const f of feasts) {
      const start = feastStart(f, yy);
      if (start === undefined) continue;
      const end = start + Math.max(1, f.days) - 1;
      if (end >= todayRd) out.push({ feast: f, start, end, inDays: start - todayRd, year: yy });
    }
  }
  return out.sort((a, b) => a.start - b.start).slice(0, count);
}
