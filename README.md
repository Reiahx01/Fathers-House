# Father's House

A gentle, phone-first guide to **sonship**, built from Nelson J. Castille's **public** teachings.
Each step offers short practices, a private journal, and his own words linked to the exact moment in his videos.

> **Status: early preview (Stage 0 "Come home" and Stage 1 "Imsety").** Expect heavy changes.
> Not an official Cave of Mystery site. Not medical or mental-health advice.

**Live preview:** https://reiahx01.github.io/Fathers-House/ · Stage 1: https://reiahx01.github.io/Fathers-House/stage-1/

## Principles
- **Public sources only.** Every video must be listed in [`content/public-sources.json`](content/public-sources.json). The build fails, and the page refuses to render, if anything else slips in.
- **His words stay his words.** Quotes are exact and carry a timestamp; the explanations around them are ours.
- **Private by design.** No accounts, no server, no trackers. A visitor's journal and choices stay in their own browser.
- **Calm and accessible.** Large tap targets, keyboard support, reduced-motion support, readable at night.

## Run it locally
Needs [Node.js 20+](https://nodejs.org). There are **no dependencies** to install.

```sh
npm start          # serves the site at http://localhost:8080
npm run check      # content validation + safety scan + unit tests (what CI runs)
```
Opening `index.html` straight from disk won't work, because browsers block loading the content files over `file://`.

## Project layout
```
index.html               Stage 0 page shell (strict Content-Security-Policy)
stage-1/index.html       Stage 1 page shell
assets/css/              tokens → base → components → session
content/                 ALL words live here, as JSON (see docs/CONTENT.md)
  site.json              site-wide labels, About, footer
  glossary.json          tap-to-explain terms
  public-sources.json    allowlist of public videos
  stages/stage-N.json    one file per stage (sections chosen by page.layout)
src/
  main.js                entry point: load → validate → render (fails closed)
  core/                  dom (safe element builder), storage, validate, sources, format
  content/               schemas + loader
  features/              one module per piece of UI (session, journal, glossary, video…)
  pages/stage.js         composes a stage page from features
tests/                   node:test unit tests for the pure modules and content
scripts/                 validate-content, check-safety, a tiny local server
docs/                    ARCHITECTURE.md, CONTENT.md
AGENTS.md                rules for AI coding assistants working in this repo
```

## Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md). AI assistants: read [AGENTS.md](AGENTS.md) first.

## Credits
Teaching: **Nelson J. Castille**, [caveofmystery.org](https://www.caveofmystery.org) · [YouTube @caveofmystery](https://www.youtube.com/@caveofmystery).
All quoted words and linked videos belong to him.

## License
- **Code:** [MIT](LICENSE) © 2026 Ahnrei Williams. Covers `src/`, `scripts/`, `tests/`, `assets/css/`, the HTML shells and config.
- **Content (`content/`):** not covered by the MIT license. Nelson J. Castille's quotes and videos remain his; the guide text is © Ahnrei Williams, all rights reserved for now. See [content/NOTICE.md](content/NOTICE.md).
