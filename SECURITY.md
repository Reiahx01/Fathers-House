# Security

## What the site does with data
- No accounts, cookies, analytics, server or network requests. Nothing a visitor types is sent anywhere.
- Journal entries and choices are kept in the visitor's own browser (`localStorage`, keys prefixed `fh:v1:`), and can be downloaded as a text file.
- Videos load from `youtube-nocookie.com` only when the visitor taps "Watch", in a sandboxed frame.

## Protections in place
- **Strict Content-Security-Policy** (`csp.ts`, added at build): scripts, styles and fonts from this site only; frames only from youtube-nocookie.com; no inline scripts, no `eval`, no other origins; `upgrade-insecure-requests`.
- **No HTML injection:** React renders text only; lint rules and a source scan ban `dangerouslySetInnerHTML`, `innerHTML`, `eval` and friends.
- **Fail-closed content:** every content file is schema-validated and checked against a public-video allowlist before it renders, in the browser and in CI.
- **Safe URLs:** links are limited to https and same-site paths; video IDs are pattern-checked before an embed URL is built.
- **Untrusted storage:** anything read back from the browser is shape-checked; bad data is dropped, never trusted.
- **Supply chain:** exact dependency versions with a lockfile, `npm ci` in CI, install scripts disabled, `npm audit` on runtime dependencies, Dependabot for npm and Actions, and every GitHub Action pinned to a commit SHA.
- **Least-privilege CI:** read-only by default; only the deploy job can write to Pages.

## Reporting a problem
Please use GitHub's **private vulnerability reporting** on this repository (Security → Report a vulnerability), or contact the maintainer directly. Please don't open a public issue for security problems.
