/** Split text into plain segments and glossary-term segments. Pure: unit tested. */

import type { GlossaryEntry } from '../../content/types';

export interface Segment {
  text: string;
  term?: string;
}

const WORD = /[\p{L}\p{N}_]/u;

function isBoundary(text: string, i: number): boolean {
  return i < 0 || i >= text.length || !WORD.test(text.charAt(i));
}

/**
 * Each term is linked once (its first whole-word match); matches never overlap
 * (when two overlap, the earlier and then longer one wins).
 */
export function tokenize(text: string, entries: readonly GlossaryEntry[]): Segment[] {
  const hits: { start: number; end: number; term: string }[] = [];
  for (const entry of entries) {
    for (const needle of entry.match ?? []) {
      let from = 0;
      let found: number;
      while ((found = text.indexOf(needle, from)) !== -1) {
        if (isBoundary(text, found - 1) && isBoundary(text, found + needle.length)) break;
        from = found + 1;
      }
      if (found !== -1) {
        hits.push({ start: found, end: found + needle.length, term: entry.term });
        break;
      }
    }
  }
  hits.sort((a, b) => a.start - b.start || b.end - a.end);
  const segments: Segment[] = [];
  let cursor = 0;
  for (const hit of hits) {
    if (hit.start < cursor) continue;
    if (hit.start > cursor) segments.push({ text: text.slice(cursor, hit.start) });
    segments.push({ text: text.slice(hit.start, hit.end), term: hit.term });
    cursor = hit.end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor) });
  return segments;
}
