/**
 * Public-source guard. The public site may only reference videos listed in
 * content/public-sources.json. Anything else fails validation (in CI) and is
 * not rendered (in the browser). This keeps members-only material out.
 */

export const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

export interface Allowlist {
  has(id: unknown): boolean;
  readonly size: number;
}

/** Every youtube_id found anywhere inside a value. */
export function collectYoutubeIds(value: unknown, found: Set<string> = new Set()): Set<string> {
  if (Array.isArray(value)) {
    for (const v of value) collectYoutubeIds(v, found);
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (k === 'youtube_id' && typeof v === 'string') found.add(v);
      else collectYoutubeIds(v, found);
    }
  }
  return found;
}

/** Build a lookup from the allowlist file's contents. */
export function createAllowlist(entries: readonly { youtube_id: string }[]): Allowlist {
  const ids = new Set(entries.map((e) => e.youtube_id));
  return {
    has: (id) => typeof id === 'string' && YOUTUBE_ID.test(id) && ids.has(id),
    size: ids.size,
  };
}

/** IDs used by `content` that are not on the allowlist. */
export function findUnlisted(content: unknown, allowlist: Allowlist): string[] {
  return [...collectYoutubeIds(content)].filter((id) => !allowlist.has(id));
}
