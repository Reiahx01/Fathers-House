/**
 * The members storybook on breaking free from gravity (#/members/flight): what's kept on this
 * device (the page you're on, whether the book was opened) and the small sums its drawings use.
 * Pure: no React, no DOM. Unit tested in tests/unit/flight.test.ts.
 */

import type { FlightKind } from './types';

/** Every kind of page the book can draw (flight/kinds.ts maps each to its component). */
export const FLIGHT_KINDS: readonly FlightKind[] = [
  'dream', 'attach', 'lord', 'frequency', 'focus', 'maat', 'wings', 'hammock',
  'joseph', 'teresa', 'catherine', 'laghima', 'raw', 'spalding', 'home',
];

export const isFlightKind = (x: unknown): x is FlightKind => typeof x === 'string' && (FLIGHT_KINDS as readonly string[]).includes(x);

export const FLIGHT_PAGE_KEY = 'flight:page';
export const FLIGHT_VISITED_KEY = 'flight:visited';

/** How many strings hold the child down on the pull-ups page. */
export const STRINGS = 6;

/** How far (in drawing units) the child has risen once `snapped` of `total` strings are gone. */
export function liftFor(snapped: number, total: number, max: number): number {
  if (!Number.isFinite(snapped) || total < 1) return 0;
  const k = Math.min(total, Math.max(0, Math.trunc(snapped))) / total;
  return Math.round(max * k);
}

/** The scale on the Ma'at page: weights on the upper and lower self, each kept to 0 … 5. */
export const clampWeight = (n: number): number => (Number.isFinite(n) ? Math.min(5, Math.max(0, Math.trunc(n))) : 0);

export const isBalanced = (upper: number, lower: number): boolean => clampWeight(upper) === clampWeight(lower);

/** The beam's tilt in degrees: the heavier side goes down (positive = the upper side's pan is lower). */
export function tiltDeg(upper: number, lower: number, max = 14): number {
  const d = clampWeight(upper) - clampWeight(lower);
  return Math.max(-max, Math.min(max, d * (max / 3)));
}

/** Gentle breathing, never holding: breathe in for `inMs`, out for `outMs`, and repeat. */
export function breathPhase(elapsedMs: number, inMs = 4000, outMs = 6000): { phase: 'in' | 'out'; k: number } {
  const cycle = inMs + outMs;
  const t = ((Number.isFinite(elapsedMs) ? elapsedMs : 0) % cycle + cycle) % cycle;
  return t < inMs ? { phase: 'in', k: t / inMs } : { phase: 'out', k: 1 - (t - inMs) / outMs };
}

/** Whole seconds left on a timer (never below 0). */
export const secondsLeft = (totalMs: number, elapsedMs: number): number => Math.max(0, Math.ceil((totalMs - elapsedMs) / 1000));

/** Which of the focus points the glowing dot sits on (head, heart, kabod), kept in range. */
export const FOCUS_POINTS = 3;
export const clampFocus = (n: number): number => (Number.isFinite(n) ? Math.min(FOCUS_POINTS - 1, Math.max(0, Math.trunc(n))) : 0);
