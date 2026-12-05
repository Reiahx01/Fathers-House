/** Splitting long members content into pages. Pure: unit tested. */

import type { Rich, RichNode } from './types';

export interface ContentPage {
  title: string;
  body: Rich;
  /** Heading ids on this page (for in-note links that point to another page). */
  ids: string[];
}

const isNode = (n: RichNode): n is Exclude<RichNode, string> => typeof n !== 'string';

export function plainOf(nodes: Rich | undefined): string {
  return (nodes ?? []).map((n) => (typeof n === 'string' ? n : plainOf(n.c))).join('');
}

function collectIds(nodes: Rich, out: string[]): string[] {
  for (const n of nodes) {
    if (!isNode(n)) continue;
    if (n.id) out.push(n.id);
    if (n.c) collectIds(n.c, out);
  }
  return out;
}

/**
 * One page per h2 section. Anything before the first h2, plus a "Key Insight" section, becomes
 * the first page ("Overview"). Horizontal rules between sections are dropped.
 */
export function splitPages(body: Rich, overview = 'Overview'): ContentPage[] {
  const pages: { title: string; body: Rich; head: string[] }[] = [{ title: overview, body: [], head: [] }];
  for (const n of body) {
    if (isNode(n) && n.t === 'h2') {
      const title = plainOf(n.c).trim().replace(/^\d+\.\s*/, '');
      if (/key insight/i.test(title) && pages.length === 1) {
        pages[0]!.body.push({ ...n, t: 'h3' });
        continue;
      }
      // The page title shows the heading, so it isn't repeated in the body (its id still belongs to the page).
      pages.push({ title, body: [], head: n.id ? [n.id] : [] });
      continue;
    }
    if (isNode(n) && n.t === 'hr') continue;
    pages[pages.length - 1]!.body.push(n);
  }
  return pages
    .filter((p, i) => i > 0 || p.body.length)
    .map((p) => ({ title: p.title, body: p.body, ids: [...p.head, ...collectIds(p.body, [])] }));
}

/** Clamp a 1-based page number from the URL. */
export function clampPage(n: number | undefined, count: number): number {
  if (!n || !Number.isFinite(n)) return 1;
  return Math.min(Math.max(1, Math.floor(n)), Math.max(1, count));
}

/** Items for one page of a list (1-based page). */
export function pageOf<T>(items: T[], page: number, size: number): T[] {
  return items.slice((page - 1) * size, page * size);
}

export function pageCount(total: number, size: number): number {
  return Math.max(1, Math.ceil(total / size));
}

/** h3 groups inside a section: [intro nodes, {title, nodes}[]]. */
export function groupByH3(nodes: Rich): { intro: Rich; groups: { title: string; id?: string; nodes: Rich }[] } {
  const intro: Rich = [];
  const groups: { title: string; id?: string; nodes: Rich }[] = [];
  for (const n of nodes) {
    if (isNode(n) && n.t === 'h3') {
      groups.push({ title: plainOf(n.c).trim(), id: n.id, nodes: [] });
      continue;
    }
    if (groups.length) groups[groups.length - 1]!.nodes.push(n);
    else intro.push(n);
  }
  return { intro, groups };
}
