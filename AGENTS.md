# Rules for AI coding assistants

This file is for any AI assistant (Copilot, Claude, Kiro, Cursor, ChatGPT…) changing this repo.
Read it fully before editing. If a request conflicts with a rule here, stop and ask the maintainer.

## 1. What this project is
A static, dependency-free site that guides people through sonship using **only public** teachings of Nelson J. Castille.
There is no server, no build step and no package dependencies. Pages are plain ES modules served by GitHub Pages.

## 2. Hard rules (never break these)
1. **Public sources only.** Never add a video, quote or detail from a course, Patreon post, unlisted class recording, private call or book.
   Every `youtube_id` must be in `content/public-sources.json`, and only the maintainer adds entries there.
2. **Never alter his words.** Text inside `quote.text` is verbatim from the captions. Don't "fix", shorten or paraphrase it.
   A new quote needs its exact start time (`start`, `start_s`) and `"confirmed": true` only after a human checked it.
3. **No HTML strings.** Don't use `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval` or `new Function`.
   Build every element with `h()` / `s()` from `src/core/dom.js`. `scripts/check-safety.mjs` enforces this.
4. **Keep the Content-Security-Policy strict.** Don't add `unsafe-inline`, `unsafe-eval`, CDNs, fonts, analytics or new origins.
   The only allowed third party is `https://www.youtube-nocookie.com` for video frames.
5. **No new dependencies, frameworks or build tools** without the maintainer's explicit approval.
6. **Visitor data stays on the device.** Use `src/core/storage.js` (namespaced `fh:v1:`). Never send journal or choices anywhere.
7. **No secrets, tokens, personal notes or private links** in the repo, ever.
8. **Licensing:** the code is MIT; `content/` is not (see `content/NOTICE.md`). Never relabel content as MIT or add another license without the maintainer.

## 3. Where things go
| Change | Put it in |
|---|---|
| Any visible words | `content/*.json` (never hard-code copy in JS) |
| A new kind of content field | `src/content/schemas.js` + `docs/CONTENT.md` |
| A new piece of UI | a new module in `src/features/`, composed in `src/pages/` |
| Pure logic (no DOM) | its own module, with a unit test in `tests/` |
| Colours, spacing, type | `assets/css/tokens.css` first |

## 4. How to work
- **Small, focused changes.** One concern per commit/PR. Explain *why* in the message.
- **Read before you write.** Open the module and its test first; match the existing style.
- **Keep modules small** (aim for < 200 lines) with one clear job and a header comment saying what it does.
- **Separate logic from DOM** so the logic can be tested in Node.
- **Run `npm run check`** before proposing a change. All three steps must pass.
- **Don't invent.** If you don't know a timestamp, a source or how something should read, leave it out and say so.
- **Don't delete or rewrite unrelated code** to make a change fit.

## 5. Accessibility checklist (every UI change)
- Real `<button>`s for actions, with visible focus and `aria-pressed` for toggles.
- Touch targets at least 44 px; text readable at 16 px.
- Works with keyboard only; Escape closes overlays and returns focus.
- Respect `prefers-reduced-motion`; decorative elements are `aria-hidden`.
- Live regions (`aria-live`) for status text that changes.

## 6. Tone of the words (if asked to draft copy)
Warm, neutral, short lines, phone-sized. Keep his terms (Royal Family, Yeshua, Elohim, Smai Tawi…) and give each a glossary entry.
Never promise outcomes, give medical or mental-health advice, or speak for Nelson.
