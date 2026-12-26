# Rules for AI coding assistants

This file is for any AI assistant (Copilot, Claude, Kiro, Cursor, ChatGPT…) changing this repo.
Read it fully before editing. If a request conflicts with a rule here, stop and ask the maintainer.

## 1. What this project is
A static site that guides people through sonship using **only public** teachings of Nelson J. Castille.
React 19 + TypeScript, built by Vite, published to GitHub Pages by CI. No server of its own. **Optional accounts** (Supabase Auth + Postgres,
see `docs/ACCOUNTS.md`) sync the journal for people who choose to sign in; everything else makes no network calls.

## 2. Hard rules (never break these)
1. **Public sources only.** Never add a video, quote or detail from a course, Patreon post, unlisted class recording, private call or book.
   Every `youtube_id` must be in `content/public-sources.json`, and only the maintainer adds entries there.
2. **Never alter his words.** `quote.text` is verbatim from the captions. Don't "fix", shorten or paraphrase it.
   A new quote needs its exact `start`/`start_s` and `"confirmed": true` only after a human checked it.
3. **No HTML strings.** No `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`,
   `eval` or `new Function`. Render text as React children. Lint and `tests/safety.test.ts` enforce this.
4. **Keep the Content-Security-Policy strict** (`csp.ts`). No `unsafe-inline`, `unsafe-eval`, CDNs, web fonts, analytics or new origins.
   The only third party is `https://www.youtube-nocookie.com` for video frames.
5. **No network requests** except accounts. Content is bundled at build time. No `fetch`, beacons, sockets or trackers in `src/`.
   The only network code is the pinned Supabase clients, loaded on demand by `src/account/client.ts`, talking to the one origin in
   `VITE_SUPABASE_URL` (the only origin added to the CSP's `connect-src`, and only when that variable is set).
6. **No new dependencies** without the maintainer's explicit approval. Versions are pinned exactly; install scripts are off (`.npmrc`).
   Approved 2026-12-26 for accounts: `@supabase/auth-js` and `@supabase/postgrest-js` (not the full `supabase-js`, which adds realtime).
7. **Visitor data stays on the device unless they sign in.** Only the journal syncs, only for a signed-in person, only to their own
   rows (row-level security, `supabase/migrations/`). Entries written signed out are uploaded only after the person says yes.
   Never sync members or healing data, never add analytics, and never put the `service_role` key anywhere in the repo.
   Otherwise: Use `useStoredState` / `src/core/storage.ts` (namespaced `fh:v1:`), and check the shape of
   anything read back (`src/core/guards.ts`). Never send choices anywhere; journal entries go only through
   `src/features/journal/journalSync.ts`.
8. **No secrets, tokens, personal notes or private links** in the repo, ever.
9. **Licensing:** the code is MIT; `content/` is not (see `content/NOTICE.md`). Never relabel content as MIT.

## 3. Where things go
| Change | Put it in |
|---|---|
| Any visible words | `content/*.json` (never hard-code copy in components) |
| A new stage | `content/stages/stage-N.json` + a label in `content/site.json` → `ui.nav.stages`. Nothing else. |
| A new kind of content field | `src/content/types.ts` + `src/content/schemas.ts` + `docs/CONTENT.md` |
| A new kind of page section | `src/features/<name>/` component → id in `src/content/sections.ts` → entry in `src/sections/registry.tsx` |
| Reusable UI | `src/components/` |
| Pure logic (no React, no DOM) | its own `.ts` module, with a test in `tests/unit/` |
| Saved visitor state | `useStoredState(key, parse)` with a guard from `src/core/guards.ts` |
| Colours, spacing, type | `assets/css/tokens.css` first |

## 4. How to work
- **Small, focused changes.** One concern per commit/PR. Explain *why* in the message.
- **Read before you write.** Open the module and its test first; match the existing style.
- **Keep modules small** (aim for < 200 lines) with one job and a header comment saying what it does.
- **Separate logic from UI** so logic is tested without a browser.
- **Run `npm run check`** (lint → types → tests → build) before proposing a change. All of it must pass.
- **Don't invent.** If you don't know a timestamp, a source or how something should read, leave it out and say so.
- **Don't delete or rewrite unrelated code** to make a change fit.

## 5. Accessibility (every UI change)
- Real `<button>`s for actions; `ToggleButton` (aria-pressed) for toggles; every input has a `<label>`.
- Overlays: the session is a native modal `<dialog>`; Escape closes or asks first; focus returns to where it was.
- Touch targets at least 44 px; text readable at 16 px; colours meet WCAG AA (check against `tokens.css`).
- Respect `prefers-reduced-motion`; decorative elements are `aria-hidden`.
- Live regions (`aria-live` / `role="status"`) for status text that changes.
- `tests/a11y.test.tsx` runs axe-core on every stage; keep it passing and add a test for new interactions.

## 6. Tone of the words (if asked to draft copy)
Warm, neutral, short lines, phone-sized. Keep his terms (Royal Family, Yeshua, Elohim, Smai Tawi…) and give each a glossary entry.
Attribute teaching to him ("He teaches…"). Never promise outcomes, give medical or mental-health advice, or speak for Nelson.

## Members area rules (also the healing area, `src/healing/`)
- Never commit decrypted members or healing content, or either password. Only `src/members/vault.enc.json` and
  `src/healing/vault.enc.json` (encrypted) belong in the repo. Seal healing content with
  `node scripts/seal-members.mjs <plain.json> "<password>" src/healing/vault.enc.json`.
- Never put real members or healing text in tests, fixtures, logs or docs. Use `tests/fixtures/members-sample.ts` and
  `tests/fixtures/healing-sample.ts`.
- Render members and healing text only through `src/members/Rich.tsx`.
