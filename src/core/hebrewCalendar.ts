/**
 * The Hebrew (lunisolar) calendar, computed (after Reingold & Dershowitz, Calendrical Calculations).
 * Months: Nisan = 1 ... Adar = 12, Adar II = 13; the year number changes at Tishrei (7).
 * Uses the civil date: the Hebrew day really begins at sunset. Pure: unit tested.
 */

const EPOCH = -1373427; // R.D. of 1 Tishrei, year 1

const mod = (a: number, b: number) => ((a % b) + b) % b;

export const isLeap = (y: number): boolean => mod(7 * y + 1, 19) < 7;
export const lastMonth = (y: number): number => (isLeap(y) ? 13 : 12);

function elapsed(y: number): number {
  const months = Math.floor((235 * y - 234) / 19);
  const parts = 12084 + 13753 * months;
  const days = 29 * months + Math.floor(parts / 25920);
  return mod(3 * (days + 1), 7) < 3 ? days + 1 : days;
}

function correction(y: number): number {
  const a = elapsed(y - 1), b = elapsed(y), c = elapsed(y + 1);
  if (c - b === 356) return 2;
  if (b - a === 382) return 1;
  return 0;
}

/** R.D. of 1 Tishrei of year y. */
export const newYear = (y: number): number => EPOCH + elapsed(y) + correction(y);
const yearDays = (y: number) => newYear(y + 1) - newYear(y);

export function monthDays(m: number, y: number): number {
  const len = yearDays(y);
  if ([2, 4, 6, 10, 13].includes(m)) return 29;
  if (m === 12 && !isLeap(y)) return 29;
  if (m === 8 && mod(len, 10) !== 5) return 29; // Cheshvan is long only in "complete" years
  if (m === 9 && mod(len, 10) === 3) return 29; // Kislev is short only in "deficient" years
  return 30;
}

/** Months of year y in calendar order, from Tishrei. */
export const monthsInOrder = (y: number): number[] => [...Array.from({ length: lastMonth(y) - 6 }, (_, i) => i + 7), 1, 2, 3, 4, 5, 6];

/** R.D. (fixed day number) of a civil date. */
export const rdOf = (year: number, month: number, day: number): number => Math.floor(Date.UTC(year, month - 1, day) / 86400000) + 719163;

/** Civil [year, month, day] of an R.D. */
export function civilOf(rd: number): [number, number, number] {
  const d = new Date((rd - 719163) * 86400000);
  return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()];
}

export interface HebrewMonthSpan {
  month: number;
  start: number; // R.D.
  days: number;
}

/** Every month of Hebrew year y with its start day. */
export function yearMonths(y: number): HebrewMonthSpan[] {
  let rd = newYear(y);
  return monthsInOrder(y).map((m) => {
    const span = { month: m, start: rd, days: monthDays(m, y) };
    rd += span.days;
    return span;
  });
}

/** The Hebrew date of a civil date. */
export function hebrewOf(year: number, month: number, day: number): { year: number; month: number; day: number } {
  const rd = rdOf(year, month, day);
  let y = year + 3760;
  while (newYear(y + 1) <= rd) y += 1;
  while (newYear(y) > rd) y -= 1;
  for (const s of yearMonths(y)) {
    if (rd < s.start + s.days) return { year: y, month: s.month, day: rd - s.start + 1 };
  }
  return { year: y, month: 6, day: 29 };
}
