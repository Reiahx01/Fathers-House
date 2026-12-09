# Architecture

## Goals
Static, private, accessible, easy to change safely, by people and by AI assistants.

## Flow
```
index.html ─> src/main.tsx ─> <App>
  1. loadShared()        validate site.json, glossary.json, public-sources.json (throws → error boundary)
  2. useRoute()          "#/" = stage-0, "#/stage-N" = stage N, anything else under "#/" = not found
  3. <StagePage slug>    lazily import content/stages/stage-N.json → validate → rules → allowlist
  4. <StageView>         path menu, hero, intro, then each id in page.layout via sections/registry.tsx
```
Any content problem fails closed: a calm message on screen, details in the console.

## Layers (imports only go downward)
| Layer | Folder | May import |
|---|---|---|
| Content (words) | `content/` | nothing |
| Core helpers | `src/core/` | nothing else in `src/` |
| Content model | `src/content/` | `core` |
| Hooks | `src/hooks/` | `core`, `app/AppContext`, feature logic |
| Components | `src/components/`, `src/layout/` | `core`, `content` types, `app` |
| Features | `src/features/<name>/` | the above + other features' exports |
| Sections registry, pages | `src/sections/`, `src/pages/` | everything above |
| App | `src/app/` | everything |

## State
| What | Where |
|---|---|
| Content, allowlist, store | `AppContext` (read with `useApp()`) |
| The stage being shown | `StageContext` (`useStage()`), so sections need no props |
| Journal | `JournalContext` (shared by practices and the journal section) |
| Practice session | `SessionContext` + pure `sessionModel.ts` reducer |
| Glossary popover | `GlossaryContext`; `<RichText>` makes terms tappable |
| Saved choices (ready ticks, sense, fruit) | `useStoredState(key, parse)` → `core/storage.ts` |

## Adding things
- **A stage:** add `content/stages/stage-N.json` and a label in `site.json` → `ui.nav.stages`. The loader finds it, the menu links it, tests check it.
- **A section type:** build `src/features/<name>/<Name>Section.tsx` (read data with `useStage()`), add the id to `SECTION_IDS`, add it to `SECTION_COMPONENTS`. TypeScript fails until all three agree.
- **A page that isn't a stage** (e.g. "My progress"): add a route kind in `app/router.ts` and render it in `App.tsx`.

## Security model
See [SECURITY.md](../SECURITY.md). The CSP is the outer wall; React text rendering, lint bans, URL checks and fail-closed content are the inner ones.

## Testing
`npm test` runs Vitest in jsdom: pure unit tests, every content file through the same checks as the browser, a source safety scan,
and axe-core accessibility checks on every stage plus keyboard tests for the session dialog and glossary.

## Members area
- Route `#/members/...` loads `src/members/MembersArea.tsx` as its own lazy chunk. Until unlocked it shows `Gate.tsx`.
- `src/members/vault.enc.json` is the only copy of the members content in the repo: gzip(JSON) → AES-256-GCM, with the key derived from the password via PBKDF2-SHA-256 (600,000 rounds). `crypto.ts` decrypts with Web Crypto; a wrong password fails the GCM check, so no password or hash is stored.
- The unlocked content lives in memory only (`MembersContext.tsx`). Worksheets save through `useStoredState` under `m:*` keys.
- Members text is a safe tree (`types.ts` `RichNode`) rendered by `Rich.tsx` with a tag whitelist and checked links. Never HTML strings.
- Update the content or change the password with `node scripts/seal-members.mjs <plain.json> "<password>"`. Keep the plain JSON out of git (`members-src/`). Older encrypted versions stay in history.
- Tests use made-up sample content (`tests/fixtures/members-sample.ts`), never the real content.

## Healing area
- `#/healing` (`src/healing/`) works like the members area but has **its own encrypted file and its own password**: `src/healing/vault.enc.json`, unlocked by `HealingContext.tsx` with the same `crypto.ts`. It shares `Gate.tsx` (passed its own texts and unlock) and `Rich.tsx`.
- Rooms: `pages/HealingHome.tsx` plus five parts routed by `route.ts` (`foundations`, `how-to-heal`, `exercises`, `body`, `practice`). Visitor data (`h:day:<date>`, `h:log`, `h:journal`) is parsed by the pure `practiceLog.ts`.
- Seal with `node scripts/seal-members.mjs <plain.json> "<password>" src/healing/vault.enc.json`. Tests use `tests/fixtures/healing-sample.ts`.
