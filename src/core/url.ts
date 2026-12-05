/** URL safety helpers. Every href/src the app builds goes through these. */

import { YOUTUBE_ID } from './sources';

/** True for https: URLs and same-origin relative paths (including "#/route" links). */
export function isSafeUrl(value: string): boolean {
  const s = String(value).trim();
  if (s.startsWith('#') || s.startsWith('./') || s.startsWith('../')) return true;
  if (s.startsWith('/') && !s.startsWith('//')) return true;
  try {
    return new URL(s).protocol === 'https:';
  } catch {
    return false;
  }
}

/** A safe href, or undefined (React then renders no href at all). */
export function safeHref(value: string): string | undefined {
  return isSafeUrl(value) ? value : undefined;
}

/** Privacy-enhanced YouTube embed URL starting at a given second. */
export function embedUrl(youtubeId: string, startSeconds: number): string {
  if (!YOUTUBE_ID.test(youtubeId)) throw new Error('video: bad id');
  const url = new URL(`https://www.youtube-nocookie.com/embed/${youtubeId}`);
  url.searchParams.set('start', String(Math.max(0, Math.floor(startSeconds || 0))));
  url.searchParams.set('rel', '0');
  return url.toString();
}
