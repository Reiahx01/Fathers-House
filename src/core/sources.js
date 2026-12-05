/**
 * Public-source guard. The public site may only reference videos listed in
 * content/public-sources.json. Anything else fails validation (in CI) and is
 * not rendered (in the browser). This keeps members-only material out.
 */

export const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

/** Every youtube_id found anywhere inside a value. */
export function collectYoutubeIds(value, found = new Set()) {
  if (Array.isArray(value)) {
    value.forEach((v) => collectYoutubeIds(v, found));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (k === 'youtube_id' && typeof v === 'string') found.add(v);
      else collectYoutubeIds(v, found);
    }
  }
  return found;
}

/** Build a lookup from the allowlist file's contents. */
export function createAllowlist(entries) {
  const ids = new Set(entries.map((e) => e.youtube_id));
  return {
    has: (id) => typeof id === 'string' && YOUTUBE_ID.test(id) && ids.has(id),
    size: ids.size,
  };
}

/** IDs used by `content` that are not on the allowlist. */
export function findUnlisted(content, allowlist) {
  return [...collectYoutubeIds(content)].filter((id) => !allowlist.has(id));
}
