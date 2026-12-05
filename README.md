# Father's House

A gentle, phone-first guide to **sonship**, built from Nelson J. Castille's **public** teachings.
Five stages, each with short practices, a private journal, and his own words linked to the exact moment in his videos.

> **Status: early preview.** Stage 0 "Come home" and the four Sons of Heru: Imsety, Hapi, Duamutef, Qebehsenuef.
> Not an official Cave of Mystery site. Not medical or mental-health advice.

**Live preview:** https://reiahx01.github.io/Fathers-House/

## Principles
- **Public sources only.** Every video must be listed in [`content/public-sources.json`](content/public-sources.json). Tests fail, and the page refuses to render, if anything else slips in.
- **His words stay his words.** Quotes are exact and carry a timestamp; the explanations around them are ours.
- **Private by design.** No accounts, no server, no trackers, no network calls. A visitor's journal and choices stay in their own browser.
- **Calm and accessible.** Keyboard and screen-reader friendly, large tap targets, reduced-motion support, AA contrast, readable at night.

## Run it locally
Needs [Node.js 22.12+](https://nodejs.org).

```sh
npm install        # exact versions; install scripts are disabled (.npmrc)
npm run dev        # local site with hot reload
npm run check      # lint → type check → tests → build (what CI runs)
```

## How it's built
- **React 19 + TypeScript**, bundled by **Vite**. Pages are hash routes (`#/stage-2`), so GitHub Pages needs no server rules.
- **Content is data.** Every word lives in `content/` as JSON, validated against schemas before it renders (fail closed).
- **Each stage is its own lazily loaded chunk.** Adding a stage is one JSON file plus a menu label.
- **CI** (GitHub Actions) lints, type-checks, tests, builds, audits and then publishes `dist/` to Pages from `main`.

## Project layout
```
index.html               page shell (the CSP is added at build time)
csp.ts                   the Content-Security-Policy
vite.config.ts           build + test config
content/                 ALL words live here (see docs/CONTENT.md)
src/
  main.tsx               entry point
  app/                   App, router, shared context, error boundary
  core/                  pure helpers: storage, validation, URLs, sources, format, guards
  content/               types, schemas, rules and the loader
  components/            reusable UI (Section, QuoteBlock, WatchButton, ToggleButton)
  layout/                starfield, top bar, path menu, footer
  features/<name>/       one folder per feature (practices, journal, glossary, fruit, …)
  sections/registry.tsx  section id → component
  pages/StagePage.tsx    composes a stage from its page.layout
  hooks/                 useStoredState, useCountdown, useWakeLock, useTone
assets/css/              tokens → base → components → session
tests/                   unit, content rules, safety scan, accessibility (axe-core)
docs/                    ARCHITECTURE.md, CONTENT.md
AGENTS.md                rules for AI coding assistants working in this repo
```

## Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md). AI assistants: read [AGENTS.md](AGENTS.md) first.

## Credits
Teaching: **Nelson J. Castille**, [caveofmystery.org](https://www.caveofmystery.org) · [YouTube @caveofmystery](https://www.youtube.com/@caveofmystery).
All quoted words and linked videos belong to him.

## License
- **Code:** [MIT](LICENSE) © 2026 Ahnrei Williams. Covers `src/`, `tests/`, `assets/css/`, the HTML shell and config.
- **Content (`content/`):** not covered by the MIT license. Nelson J. Castille's quotes and videos remain his; the guide text is © Ahnrei Williams, all rights reserved for now. See [content/NOTICE.md](content/NOTICE.md).
