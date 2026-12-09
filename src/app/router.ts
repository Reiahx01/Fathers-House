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
  | { kind: 'not-found' };

export const MEMBERS_HREF = '#/members';

export const HEALING_HREF = '#/healing';

export const HOME_SLUG = 'stage-0';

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
