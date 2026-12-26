/**
 * The sign-in client (Supabase Auth) and database client (PostgREST), loaded on demand so visitors
 * who never sign in download none of it. The publishable key is public by design: the database's
 * row-level security (supabase/migrations) is what keeps each person's data their own.
 * Never put the service_role key anywhere in this repo.
 */

import type { GoTrueClient } from '@supabase/auth-js';
import type { PostgrestClient } from '@supabase/postgrest-js';
import { config } from './config';

/** Saved session key; matches core/storage's namespace (store key "auth"). */
export const AUTH_STORAGE_KEY = 'fh:v1:auth';

let auth: Promise<GoTrueClient> | null = null;

export function getAuth(): Promise<GoTrueClient> {
  if (config.mode === 'off') return Promise.reject(new Error('Accounts are not set up.'));
  auth ??= import('@supabase/auth-js').then(
    (m) =>
      new m.GoTrueClient({
        url: `${config.url}/auth/v1`,
        headers: { apikey: config.key },
        storageKey: AUTH_STORAGE_KEY,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce', // returns ?code=…, which doesn't clash with the #/ hash router
      }),
  );
  return auth;
}

/** A database client acting as the signed-in person. Throws when nobody is signed in. */
export async function getDb(): Promise<PostgrestClient> {
  const a = await getAuth();
  const { data } = await a.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('Not signed in.');
  const { PostgrestClient: Client } = await import('@supabase/postgrest-js');
  return new Client(`${config.url}/rest/v1`, { headers: { apikey: config.key, Authorization: `Bearer ${token}` } });
}
