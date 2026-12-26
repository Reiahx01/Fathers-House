/**
 * Account settings, read at build time from VITE_ variables (GitHub Actions variables in CI).
 * - off:     no settings. All sign-in UI is hidden and the site works exactly as before.
 * - preview: settings present but not launched. Sign-in shows only for visitors who open #/account
 *            (a soft launch for testing on the live site; it is not a security boundary).
 * - on:      VITE_ACCOUNTS_LAUNCHED=1. Sign-in shows for everyone.
 */

import { authOriginFrom, isPublishableKey } from './origin';

export type AccountMode = 'off' | 'preview' | 'on';

export interface AccountConfig {
  mode: AccountMode;
  url: string;
  key: string;
}

export function readConfig(env: Readonly<Record<string, unknown>>): AccountConfig {
  const url = authOriginFrom(typeof env.VITE_SUPABASE_URL === 'string' ? env.VITE_SUPABASE_URL : undefined);
  const key = typeof env.VITE_SUPABASE_ANON_KEY === 'string' ? env.VITE_SUPABASE_ANON_KEY.trim() : '';
  if (!url || !isPublishableKey(key)) return { mode: 'off', url: '', key: '' };
  return { mode: env.VITE_ACCOUNTS_LAUNCHED === '1' ? 'on' : 'preview', url, key };
}

export const config: AccountConfig = readConfig(import.meta.env as Readonly<Record<string, unknown>>);
