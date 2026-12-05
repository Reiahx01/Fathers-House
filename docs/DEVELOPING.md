# Developing Father's House

The code side of the project. For what the site is, see the [README](../README.md).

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

## More
- [ARCHITECTURE.md](ARCHITECTURE.md): how the pieces fit, and how to add a stage or a section
- [CONTENT.md](CONTENT.md): every content field
- [AGENTS.md](../AGENTS.md): rules for AI coding assistants
- [CONTRIBUTING.md](../CONTRIBUTING.md): workflow, including updating without git
