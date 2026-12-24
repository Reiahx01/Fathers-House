/**
 * Which video a page opens by default: the first public video a visitor meets, in page order
 * (the intro's heart line, then each section in page.layout). Pure: unit tested.
 */

import { collectQuotes } from '../content/rules';
import type { Quote, Stage } from '../content/types';

export const videoKey = (q: Pick<Quote, 'youtube_id' | 'start_s'>): string => `${q.youtube_id}@${q.start_s}`;

/** Sections whose quotes are shown without a video button, or not by default (the witnesses' quotes sit inside closed cards). */
const NO_VIDEO = new Set(['care', 'ready', 'journal', 'witnesses']);

/** Pickers that open on their first item: section id -> the list it picks from. */
const PICKS: Record<string, string> = { heavens: 'heavens', umbrella: 'kinds', discern: 'cards', courts: 'courts', reread: 'cards' };

/** What a section shows first, before the visitor taps anything. */
function shownFirst(stage: Stage, id: string): unknown {
  if (id === 'cards') return stage.cards[0];
  if (id === 'practices') return stage.practices[0]?.quote;
  const cfg = (stage.page.sections as Record<string, unknown>)[id];
  if (!cfg || typeof cfg !== 'object') return undefined;
  const key = PICKS[id];
  if (!key) return cfg;
  const obj = cfg as Record<string, unknown>;
  const list = obj[key];
  const rest = Object.fromEntries(Object.entries(obj).filter(([k]) => k !== key));
  return Array.isArray(list) ? [list[0], rest] : cfg;
}

export function firstVideoKey(stage: Stage, isPublic: (id: string) => boolean): string | null {
  const order: unknown[] = [stage.intro.heart_line];
  for (const id of stage.page.layout) if (!NO_VIDEO.has(id)) order.push(shownFirst(stage, id));
  for (const part of order) {
    for (const { quote } of collectQuotes(part)) if (isPublic(quote.youtube_id)) return videoKey(quote);
  }
  return null;
}
