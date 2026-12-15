/**
 * The Content-Security-Policy for the built site. It is injected into index.html at build time
 * (the dev server needs inline scripts for hot reload, so it runs without it).
 * Keep it strict: no 'unsafe-inline', no 'unsafe-eval', no CDNs, fonts or trackers.
 * The only third party is youtube-nocookie.com, for video frames. Media loads from the site itself
 * (the background-music track in public/audio/).
 */
export const CSP_DIRECTIVES: Readonly<Record<string, string>> = {
  'default-src': "'none'",
  'script-src': "'self'",
  'style-src': "'self'",
  'img-src': "'self' data:",
  'font-src': "'self'",
  'connect-src': "'self'",
  'frame-src': 'https://www.youtube-nocookie.com',
  'media-src': "'self'",
  'worker-src': "'none'",
  'manifest-src': "'self'",
  'base-uri': "'none'",
  'form-action': "'none'",
  'object-src': "'none'",
  'upgrade-insecure-requests': '',
};

export const CSP = Object.entries(CSP_DIRECTIVES)
  .map(([k, v]) => (v ? `${k} ${v}` : k))
  .join('; ');
