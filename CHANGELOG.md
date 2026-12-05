# Changelog

## 0.4.1 — 2026-12-05
- Stage 3: the angel tag practice moved out of the public site (planned for the members area).
- README rewritten for visitors (the path, what to expect, the planned members area); developer notes moved to `docs/DEVELOPING.md`.

## 0.4.0 — 2026-12-05
- **Stages 2–4 are open:** Hapi (advocacy and community), Duamutef (energy, creativity and seeing, with a care note) and
  Qebehsenuef (purity and dwelling above). Each has six teaching cards, four practices, ready-when checks and journal prompts.
  All 48 new quotes are checked word-for-word against the videos' captions, with start times. 16 public videos added to the allowlist.
- Nine new glossary terms (Hapi, Duamutef, Qebehsenuef, Tehuti, Amen/Ra/Ptah, Perichoresis, discerning of spirits, interpretation, angels).
- **Rebuilt in React 19 + TypeScript with Vite.** One component per feature, a section registry, shared contexts, typed content,
  hash routing (`#/stage-2`) and one lazily loaded chunk per stage. Adding a stage is now one JSON file and a menu label.
- **Security:** CSP moved to `csp.ts` and added at build (now also `upgrade-insecure-requests`, no `media`/`worker`); lint bans on HTML strings,
  `eval` and network calls; sandboxed video frames; shape-checked storage; exact versions, no install scripts, `npm audit`, Dependabot for npm,
  and GitHub Actions pinned to commit SHAs. CI publishes to Pages with least-privilege permissions.
- **Accessibility:** the practice session is now a native modal dialog (focus stays inside, background inert, Escape asks first, focus returns);
  "End now?" is an on-screen choice instead of a browser popup; time-up is announced; focus moves to the heading on navigation; every input is labelled;
  "coming soon" menu labels now meet contrast; axe-core runs on every stage in CI.
- `stage-1/` now redirects to `#/stage-1`.

## 0.3.2 — 2026-12-05
- Licensed the **code** under MIT (`LICENSE`). Content in `content/` is excluded: Nelson J. Castille's quotes and videos remain his, and the guide text is all rights reserved for now (`content/NOTICE.md`).

## 0.3.1 — 2026-12-05
- Added the **nine-fruit tracker** to Stage 1.

## 0.3.0 — 2026-12-05
- Added **Stage 1 · Imsety**, page layouts from JSON, the path menu and per-stage accent colours.

## 0.2.0 — 2026-12-04
- Restructured into a modular, dependency-free codebase with schemas, an allowlist guard, a safety scan, unit tests and CI.

## 0.1.0 — 2026-12-04
- First preview: Stage 0 "Come home" as a single page.
