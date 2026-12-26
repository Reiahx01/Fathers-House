/**
 * A tiny hash router: "#/" is Stage 0, "#/stage-2" is Stage 2. Hash routes need no server
 * rewrites, so every page works on GitHub Pages. Unknown "#/..." routes show "not found";
 * hashes that aren't routes (e.g. "#main" from the skip link) leave the current page alone.
 */

import { useEffect, useState } from 'react';

export type Route =
  | { kind: 'stage'; slug: string }
  | { kind: 'members'; path: string }
  | { kind: 'healing'; path: string }
  | { kind: 'account' }
  | { kind: 'privacy' }
  | { kind: 'not-found' };

export const MEMBERS_HREF = '#/members';

export const HEALING_HREF = '#/healing';

/** Your account (profile picture, name, export, delete) and the privacy page. */
export const ACCOUNT_HREF = '#/account';
export const PRIVACY_HREF = '#/privacy';

export const HOME_SLUG = 'stage-0';

/** "Putting it all together": the picture book opens as a modal over the page; "#/drawn" is its deep link. */
export const BOOK_SLUG = 'drawn';
export const BOOK_HREF = `#/${BOOK_SLUG}`;

/** True for a link that should open the picture book instead of navigating ("#/drawn", "#/drawn/"). */
export function isBookHref(href: string | null | undefined): boolean {
  return typeof href === 'string' && href.replace(/\/+$/, '') === BOOK_HREF;
}

/** The Cloud of Witnesses: "#/witnesses/<slug>" opens that person's card on the witnesses page. */
export const WITNESSES_SLUG = 'witnesses';

/** Pages whose "#/<page>/<item>" links open the page itself (the page reads the item from the hash). */
const DEEP_LINK_PAGES: readonly string[] = [WITNESSES_SLUG];

/** Link to one witness's card. */
export function witnessHref(slug: string): string {
  return `#/${WITNESSES_SLUG}/${slug}`;
}

/** The card slug in "#/witnesses/<slug>", or null. */
export function witnessFromHash(hash: string): string | null {
  const m = /^#\/witnesses\/([a-z0-9-]+)\/?$/.exec(hash);
  return m?.[1] ?? null;
}

/** Link target for a stage. */
export function hrefFor(slug: string): string {
  return slug === HOME_SLUG ? '#/' : `#/${slug}`;
}

/** Route for a location hash, or null when the hash isn't a route. */
export function parseHash(hash: string, slugs: readonly string[]): Route | null {
  if (hash === '' || hash === '#' || hash === '#/') return { kind: 'stage', slug: HOME_SLUG };
  if (!hash.startsWith('#/')) return null;
  const id = hash.slice(2).replace(/\/+$/, '');
  if (id === 'members' || id.startsWith('members/')) return { kind: 'members', path: id.slice('members'.length).replace(/^\//, '') };
  if (id === 'healing' || id.startsWith('healing/')) return { kind: 'healing', path: id.slice('healing'.length).replace(/^\//, '') };
  if (id === 'account') return { kind: 'account' };
  if (id === 'privacy') return { kind: 'privacy' };
  const base = id.split('/')[0] ?? '';
  if (id.includes('/') && DEEP_LINK_PAGES.includes(base) && slugs.includes(base) && /^[a-z0-9-]+\/[a-z0-9-]+$/.test(id)) return { kind: 'stage', slug: base };
  return slugs.includes(id) ? { kind: 'stage', slug: id } : { kind: 'not-found' };
}

/** The current route, plus how many times the visitor has navigated (0 on first load). */
export function useRoute(slugs: readonly string[]): { route: Route; navigations: number } {
  const [state, setState] = useState(() => ({
    route: parseHash(window.location.hash, slugs) ?? { kind: 'stage' as const, slug: HOME_SLUG },
    navigations: 0,
  }));
  useEffect(() => {
    const onChange = () => {
      const next = parseHash(window.location.hash, slugs);
      if (next) setState((s) => ({ route: next, navigations: s.navigations + 1 }));
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, [slugs]);
  return state;
}
