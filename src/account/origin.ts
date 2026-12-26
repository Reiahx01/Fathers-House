/**
 * The one extra origin accounts may talk to: a Supabase project URL, checked strictly so a bad
 * setting can't widen the Content-Security-Policy. Pure (no import.meta), so csp.ts can use it too.
 */

const SUPABASE_ORIGIN = /^https:\/\/[a-z0-9]{8,40}\.supabase\.co$/;

/** "https://<ref>.supabase.co" if the setting is exactly that, else null. */
export function authOriginFrom(url: string | undefined | null): string | null {
  if (typeof url !== 'string') return null;
  const u = url.trim().replace(/\/+$/, '');
  return SUPABASE_ORIGIN.test(u) ? u : null;
}

/** The publishable (anon) key: public by design, but still checked for shape. */
export function isPublishableKey(key: string | undefined | null): key is string {
  return typeof key === 'string' && /^[A-Za-z0-9._-]{20,400}$/.test(key.trim());
}
