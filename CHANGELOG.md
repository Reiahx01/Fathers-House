# Changelog

## 0.3.2 — 2026-12-05
- Licensed the **code** under MIT (`LICENSE`). Content in `content/` is excluded: Nelson J. Castille's quotes and videos remain his, and the guide text is all rights reserved for now (`content/NOTICE.md`).

## 0.3.1 — 2026-12-05
- Added the **nine-fruit tracker** to Stage 1: tap shows · growing · thin for each fruit; saved per day on the device (last 120 days), with a summary, a prompt when something is thin, and a count of days you've taken stock.
- New `fruit` page section and `page.fruit` content; content checks require it when the layout lists it.

## 0.3.0 — 2026-12-05
- Added **Stage 1 · Imsety** (`stage-1/`): six teaching cards, four heart-work practices, a care note with crisis-line links, and practice-specific safety notes shown before you begin and during the session.
- Stage pages are now built from `page.layout` in each stage's JSON, so stages can include different sections without code changes.
- Added a "path" menu across the stages (later stages marked coming soon) and a per-stage accent colour.
- Content checks now verify file name ↔ stage number and that every layout section has its content.
- CI actions updated to `actions/checkout@v7` and `actions/setup-node@v7` (Dependabot).

## 0.2.0 — 2026-12-04
- Restructured into a modular, dependency-free codebase: content in JSON, small ES modules, safe DOM builder.
- Added content schemas, a public-source allowlist guard, a safety scan, unit tests and CI.
- Practice timers now use timestamps, so they stay accurate when a phone dims; the screen is kept awake during timed steps where supported.
- "Today" dates use the visitor's local day.
- Added AGENTS.md (rules for AI assistants), CONTRIBUTING, SECURITY and docs.

## 0.1.0 — 2026-12-04
- First preview: Stage 0 "Come home" as a single page.
