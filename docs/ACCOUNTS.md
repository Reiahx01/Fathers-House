# Accounts (optional sign-in and journal sync)

Accounts are **off** until the settings below exist. With them off, no sign-in code loads, the CSP is unchanged,
and the site behaves exactly as before. One sign-in covers the whole site.

## What it does
- Sign in with Google or an emailed link (no passwords stored anywhere).
- The shared journal (journal section + "What came?") saves on the device first and syncs to the person's own account.
- Entries written signed out are added to an account only after the person says yes.
- Profile: display name and picture (emoji, own GIF up to 500 KB, or a photo shrunk to 256 px on the device).
- `#/account`: picture, name, export, sign out and clear this device, delete account. `#/privacy`: what's stored.
- Members and healing journals are **not** synced.

## Modes
| Settings | Mode | What visitors see |
|---|---|---|
| none | off | nothing new |
| `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` | preview | sign-in only on devices that open `#/account` (for testing on the live site) |
| plus `VITE_ACCOUNTS_LAUNCHED=1` | on | sign-in for everyone |

Preview is a soft launch, not a lock: the database rules protect the data in every mode.

## One-time setup (maintainer)
1. Create a Supabase project. Check the current free-tier limits.
2. **SQL editor:** paste and run `supabase/migrations/0001_accounts.sql`.
3. **Authentication → URL configuration:** Site URL and an allowed redirect URL = `https://reiahx01.github.io/Fathers-House/`.
4. **Authentication → Sign-in methods:** Email on (magic link); turn **off** email + password sign-ups. Add Google (a Google Cloud OAuth client; use the redirect URI Supabase shows).
5. **Email:** Supabase's built-in email is only for testing (it sends very few emails per hour). Before launch, add a custom SMTP sender (Authentication → Emails → SMTP).
6. **GitHub → Settings → Secrets and variables → Actions → Variables:** `VITE_SUPABASE_URL` (`https://<ref>.supabase.co`) and `VITE_SUPABASE_ANON_KEY` (the **publishable** key). Later, `VITE_ACCOUNTS_LAUNCHED` = `1` to launch.
7. `.github/workflows/ci.yml` must pass those variables to the **Build** step:
   ```yaml
   - name: Build
     run: npm run build
     env:
       VITE_SUPABASE_URL: ${{ vars.VITE_SUPABASE_URL }}
       VITE_SUPABASE_ANON_KEY: ${{ vars.VITE_SUPABASE_ANON_KEY }}
       VITE_ACCOUNTS_LAUNCHED: ${{ vars.VITE_ACCOUNTS_LAUNCHED }}
   ```
   (The sync workflow can't change workflow files; edit this one on github.com.)
8. **Never** put the `service_role` key in the repo, the site or a GitHub variable.

## Security choices
- Every row is readable and writable only by its owner (`user_id = auth.uid()`); visitors who aren't signed in get nothing.
  Column grants stop anyone setting `user_id` themselves. `tests/rls.test.ts` checks this against a throwaway database.
- The publishable key is public by design; row-level security is what protects the data.
- CSP: `connect-src` gains exactly the validated project origin; nothing else changes (no new scripts, frames or image origins).
- Sign-in code (`@supabase/auth-js`, `@supabase/postgrest-js`, pinned) loads only when a session exists or someone taps Sign in.
- PKCE sign-in; the `?code=` is removed from the address bar after sign-in.
- Same "check your email" message for every address. Sign-out is per device and removes that account's entries from the device.
- Standard protection, not end-to-end encryption: the maintainer could technically open the database. The privacy page says so.

## Running the access test locally
`supabase start`, then set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` from `supabase status` and run
`npx vitest run tests/rls.test.ts`. Without those variables the test is skipped (as in normal CI).
