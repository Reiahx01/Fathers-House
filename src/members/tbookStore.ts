/**
 * The members storybook on tongues and interpretation (opened as a modal; deep link
 * #/members/tongues/book): what's kept on this device (the page you're on, whether the book was
 * opened, the optional journal box), the link that opens it, and the small sums its
 * drawings use. Pure: no React, no DOM. Unit tested in tests/unit/tbook.test.ts.
 */

import type { TBookKind } from './types';

/** Every kind of page the book can draw (tbook/kinds.ts maps each to its component). */
export const TBOOK_KINDS: readonly TBookKind[] = [
  'what', 'receive', 'babble', 'spirit', 'within', 'kinds', 'daily',
  'mystery', 'ask', 'listen', 'impress', 'write', 'ekklesia', 'end',
];

export const isTBookKind = (x: unknown): x is TBookKind => typeof x === 'string' && (TBOOK_KINDS as readonly string[]).includes(x);

export const TBOOK_PAGE_KEY = 'tbook:page';
export const TBOOK_VISITED_KEY = 'tbook:visited';
export const TBOOK_JOURNAL_KEY = 'tbook:journal';

/** The members-area path and link that open the book (over whatever members page you're on). */
export const TBOOK_PATH = 'tongues/book';
export const TBOOK_HREF = `#/members/${TBOOK_PATH}`;

/** True only for a link to the book itself (with or without a trailing slash). */
export function isTBookHref(href: string | null | undefined): boolean {
  return href === TBOOK_HREF || href === `${TBOOK_HREF}/`;
}

/** The journal box keeps at most this many characters. */
export const JOURNAL_MAX = 1000;

/** Keep only printable text: no control characters except line breaks and tabs. */
function cleanText(s: string): string {
  return Array.from(s)
    .filter((ch) => {
      const c = ch.codePointAt(0) ?? 0;
      return c === 9 || c === 10 || c === 13 || (c >= 32 && c !== 127);
    })
    .join('');
}

/** Whatever is stored becomes a string of at most JOURNAL_MAX characters ("" for anything else). */
export function parseJournal(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return cleanText(raw).slice(0, JOURNAL_MAX);
}

/** The talk-then-listen round: a minute of tongues, then a minute of silence. */
export const TALK_MS = 60000;
export const LISTEN_MS = 60000;

/** Which half of the round you're in, and whole seconds left in it. */
export function roundPhase(elapsedMs: number): { phase: 'talk' | 'listen' | 'done'; left: number } {
  const t = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  if (t < TALK_MS) return { phase: 'talk', left: Math.ceil((TALK_MS - t) / 1000) };
  if (t < TALK_MS + LISTEN_MS) return { phase: 'listen', left: Math.ceil((TALK_MS + LISTEN_MS - t) / 1000) };
  return { phase: 'done', left: 0 };
}

/** Taps to fill the temple, ribbons on the mystery box, and the loading ring's steps. */
export const FILL_STEPS = 3;
export const RIBBONS = 3;
export const LOAD_STEPS = 4;
