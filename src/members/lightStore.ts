/**
 * The members storybook on solarization and the Aten (#/members/light): what's kept on this device
 * (the page you're on, whether the book was opened, the optional "my words" lines) and the small sums
 * its drawings use. Pure: no React, no DOM. Unit tested in tests/unit/light.test.ts.
 */

import type { LightKind } from './types';

/** Every kind of page the book can draw (light/kinds.ts maps each to its component). */
export const LIGHT_KINDS: readonly LightKind[] = [
  'hidden', 'whole', 'storm', 'thoughts', 'breath', 'relax', 'plexus', 'morning', 'aten',
  'sekhmet', 'khepra', 'heru', 'grid', 'spirits', 'enoch', 'play', 'words', 'become',
];

export const isLightKind = (x: unknown): x is LightKind => typeof x === 'string' && (LIGHT_KINDS as readonly string[]).includes(x);

export const LIGHT_PAGE_KEY = 'light:page';
export const LIGHT_VISITED_KEY = 'light:visited';
export const LIGHT_WORDS_KEY = 'light:words';

/** The "my words" box keeps at most this many characters. */
export const WORDS_MAX = 500;

/** Keep only printable text: no control characters except line breaks and tabs. */
function cleanText(s: string): string {
  return Array.from(s)
    .filter((ch) => {
      const c = ch.codePointAt(0) ?? 0;
      return c === 9 || c === 10 || c === 13 || (c >= 32 && c !== 127);
    })
    .join('');
}

/** Whatever is stored becomes a string of at most WORDS_MAX characters ("" for anything else). */
export function parseWords(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return cleanText(raw).slice(0, WORDS_MAX);
}

/** A step counter kept to 0 … max (whole numbers only). */
export function clampStep(n: unknown, max: number): number {
  if (typeof n !== 'number' || !Number.isFinite(n) || max < 0) return 0;
  return Math.min(max, Math.max(0, Math.trunc(n)));
}

/** Mark one item in a list of switches as on (out-of-range indexes change nothing). */
export function lightOne(list: readonly boolean[], i: number): boolean[] {
  return list.map((v, k) => (k === i ? true : v));
}

/** How many switches are on. */
export const countOn = (list: readonly boolean[]): number => list.filter(Boolean).length;

/** How far along (0 … 1) a counter is, for drawings that grow or clear step by step. */
export function share(n: number, max: number): number {
  if (!Number.isFinite(n) || max <= 0) return 0;
  return Math.min(1, Math.max(0, n / max));
}

/** Pieces to gather home on the "holy = whole" page, breaths on the storm page, ignores on the thoughts page. */
export const PIECES = 6;
export const STORM_BREATHS = 4;
export const IGNORES = 4;
/** Fill levels for the solar plexus page, and the belly circles counted there. */
export const PLEXUS_LEVELS = 4;
export const CIRCLES = 36;
/** Steps in his Aten exercise. */
export const ATEN_STEPS = 4;
