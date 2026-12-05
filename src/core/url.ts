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

/** A short clip of a public video: starts playing at `start`, stops at `end` (seconds). */
export function clipUrl(youtubeId: string, startSeconds: number, endSeconds: number): string {
  if (!YOUTUBE_ID.test(youtubeId)) throw new Error('video: bad id');
  const start = Math.max(0, Math.floor(startSeconds || 0));
  const end = Math.max(start + 1, Math.floor(endSeconds || 0));
  const url = new URL(`https://www.youtube-nocookie.com/embed/${youtubeId}`);
  url.searchParams.set('start', String(start));
  url.searchParams.set('end', String(end));
  url.searchParams.set('autoplay', '1');
  url.searchParams.set('rel', '0');
  url.searchParams.set('playsinline', '1');
  return url.toString();
}
