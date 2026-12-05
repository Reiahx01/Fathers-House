# Architecture

## Goals
Static, private, accessible, easy to change safely, by people and by AI assistants.

## Flow
```
index.html ── loads ──> src/main.js
  1. drawStarfield()                       decorative sky
  2. loadStageContent('stage-0')           fetch JSON → validate against schemas → check public allowlist
  3. renderStagePage(root, content)        compose feature modules
  On any content error: show a friendly message and log details (fail closed).
```

## Layers
| Layer | Folder | May depend on |
|---|---|---|
| Content (words) | `content/` | nothing |
| Core utilities | `src/core/` | nothing else in `src/` |
| Content loading | `src/content/` | `core` |
| Features (UI pieces) | `src/features/` | `core`, other features' exports |
| Pages | `src/pages/` | `core`, `features` |
| Entry | `src/main.js` | everything |

Rules: no circular imports; features never fetch content themselves; pages hold no copy.

## Key modules
- **`core/dom.js`**: the only way to create elements. Text is always `textContent`; handlers only via `on`; URLs checked.
- **`core/storage.js`**: namespaced, versioned, never throws; falls back to memory when storage is blocked.
- **`core/validate.js`** + **`content/schemas.js`**: tiny schema checker used in the browser and in CI.
- **`core/sources.js`**: public-video allowlist guard.
- **`features/timer.js`**: timestamp-based countdown (accurate after the screen sleeps).
- **`features/session.js`**: full-screen practice runner (steps, timers, talk/listen phases, "What came?").
- **`features/glossary.js`**: pure `tokenize()` + accessible popover.

## Adding a stage
1. Add `content/stages/stage-N.json` (see docs/CONTENT.md). List the sections you want in `page.layout`, in order.
2. Add any new public videos to `content/public-sources.json` (maintainer only).
3. Add `stage-N/index.html`: copy `stage-1/index.html` and change `data-stage` and the title/description. Keep `data-root="../"`.
4. Give the stage a `path` in `content/site.json` → `ui.nav.stages` so the menu links to it.
5. `npm run check`.

## Page layout
`src/pages/stage.js` renders the hero and introduction, then each id in `page.layout` through a small registry
(`care`, `sense`, `practices`, `fruit`, `notice`, `cards`, `ready`, `journal`). A new kind of section means: a module in
`src/features/`, an entry in that registry, and the id added to `SECTIONS` in `src/content/schemas.js`.

## Security model
See [SECURITY.md](../SECURITY.md). The CSP in `index.html` is the outer wall; `dom.js` and the safety scan are the inner one.
