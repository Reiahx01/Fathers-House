/** The Cloud of Witnesses: search, filters and card ids. Pure (no React, no DOM), unit tested. */

import type { Witness, WitnessRow } from '../../content/types';

export interface WitnessFilter {
  query: string;
  row: WitnessRow | null;
  gift: string | null;
}

export const NO_FILTER: WitnessFilter = { query: '', row: null, gift: null };

/** Lower-case, accents stripped, punctuation turned into spaces: "Ávila!" -> "avila". */
export function fold(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** What a search looks through: name, years, place, blurb and the person's gift labels. */
export function haystack(p: Witness, giftLabels: ReadonlyMap<string, string>): string {
  const gifts = p.gifts.map((g) => giftLabels.get(g) ?? g);
  return fold([p.name, p.years, p.place, p.blurb, ...gifts].join(' '));
}

/** True when a person passes the row, the gift and every word of the search. */
export function matches(p: Witness, f: WitnessFilter, giftLabels: ReadonlyMap<string, string>): boolean {
  if (f.row && p.row !== f.row) return false;
  if (f.gift && !p.gifts.includes(f.gift)) return false;
  const words = fold(f.query).split(' ').filter(Boolean);
  if (words.length === 0) return true;
  const hay = haystack(p, giftLabels);
  return words.every((w) => hay.includes(w));
}

export function filterPeople(people: readonly Witness[], f: WitnessFilter, giftLabels: ReadonlyMap<string, string>): Witness[] {
  return people.filter((p) => matches(p, f, giftLabels));
}

export function isFiltered(f: WitnessFilter): boolean {
  return f.row !== null || f.gift !== null || fold(f.query) !== '';
}

/** DOM id of a person's card ("w-francis-of-assisi"). */
export function cardId(slug: string): string {
  return `w-${slug}`;
}

/** Add or remove a slug from the set of open cards (returns a new set). */
export function toggleOpen(open: ReadonlySet<string>, slug: string): Set<string> {
  const next = new Set(open);
  if (next.has(slug)) next.delete(slug);
  else next.add(slug);
  return next;
}
