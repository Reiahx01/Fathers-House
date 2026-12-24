# Content guide

All visible words live in `content/`. Code never contains copy.

## Files
| File | Holds |
|---|---|
| `site.json` | Site name, teacher, UI labels (`ui.shell`, `ui.session`, `ui.journal`, `ui.video`, `ui.glossary`, `ui.nav`, `ui.care`), footer, About. Optional `ui.book` (`kicker`, `title`, `text`, `cta`, `resume`, `close`): the Home "Putting it all together" button and the modal that holds the picture book (`content/focus/drawn.json`; `#/drawn` and any link to it open the modal) |
| `glossary.json` | Terms: `term`, `plain`, optional `bridges` (`church`, `other_path`), optional `quote`, `match` (words that link to it) |
| `public-sources.json` | `{ youtube_id, title }` for every public video the site may reference. `title` must match each quote's `video_title`. |
| `stages/stage-N.json` | One stage: intro, optional `care` note, cards, practices, ready-when, journal prompts, safety line, page copy and `page.layout` |

## The quote object
```json
{ "text": "exact words", "video_title": "…", "youtube_id": "11-char id", "start": "6:24", "start_s": 384, "confirmed": true }
```
- `text` is verbatim from the captions. Never edit it for style.
- `start` / `start_s` are where his words begin, and must agree (`384` → `"6:24"`, `5041` → `"1:24:01"`).
- `confirmed` is set to `true` only by a person who checked it. Unconfirmed quotes fail the checks.

## A practice
```json
{ "id": "p0-sit", "title": "…", "why": "…", "what_came": "…", "quote": { … }, "safety": "optional",
  "sources": [{ "youtube_id": "…" }],
  "short":  { "minutes": 5,  "steps": [{ "text": "…" }, { "text": "…", "timer": "1:00" }] },
  "deeper": { "minutes": 20, "steps": [{ "text": "…", "timer": "7:00", "phase": "talk" }] } }
```
- `timer` is optional (`m:ss`). `phase` is optional: `talk` or `listen` (shows the talk → listen bar).
- Step timers should roughly add up to `minutes` (the tests allow 25% over).
- `safety` is shown above the steps and at the foot of the session in place of the stage's own line.

## Stage page layout
`page.layout` lists the sections to show, in order. Allowed ids: `care`, `sense`, `practices`, `fruit`, `notice`, `cards`, `ready`, `journal`.
- `care` needs the stage's `care` object: `{ "title", "text", "help": ["…"] }` (crisis lines).
- `sense` needs `page.sense_options`; `notice` needs `page.notice_items`; `fruit` needs `page.fruit` (`items` and `states`, each `{ id, label }`).
- Every section except `care` needs its headings in `page.sections.<id>`.

## Adding a stage
1. Write `content/stages/stage-N.json` (`"n": N`).
2. Add any new public videos to `public-sources.json` (maintainer only).
3. Make sure `site.json` → `ui.nav.stages` has `{ "slug": "stage-N", "label": "N · Name" }`.
4. `npm run check`. The stage appears at `#/stage-N`.

## Checking your change
`npm test` reports every problem with its path, e.g. `stage-0.practices[1].short.steps[2].timer: does not match …`.

## Focus pages
`content/focus/<slug>.json` is a page beside the path, routed at `#/<slug>`. It uses the same schema and checks as a stage (the file name must match `slug`, and it can't be named like a stage). List it in `site.json` under `ui.nav.extras` so it shows in the path menu.

## "Go further" cards
A stage (or focus page) can end its introduction with cards to other pages: `intro.links_label` (e.g. "Go further") and `intro.links`, a list of `{ to, icon, title, text, members? }`. `to` is a route without `#/`: a page beside the path (`prayer`) or a members section (`members/nine`, `members/heaven`, `members/manifestation`; set `members: true`, which shows the 🔒 Members tag). Card text is plain (no glossary links). `tests/content.test.ts` checks every target exists, and stage intros no longer point to pages "in the path menu" in prose.

### Times & seasons, warfare and demons sections (v0.37.0)
| Section id | Page | Content in `page.sections.<id>` |
|---|---|---|
| `watches` | times | `parts` (id, `from` hour, `kind` night/day, name, note, ref) + labels. Saved: `t:watches`. |
| `sky` | times | `signs` (id, name, glyph, `start` [month, day], dates, month, tribe, note?) + labels. Saved: `t:sky:birth`. |
| `months` | times | `names` (month number → name; `12L` = Adar I), `feasts` (id, name, month, day, days, note, ref) + labels. Computed on the device. |
| `layers` | warfare | `layers` (outermost first), `tells`, `quote` + labels. |
| `home` | warfare | `spots` (x/y in percent on the plan), `habits`, `quote` + labels. Saved: `w:home`, `w:home:habits`. |
| `umbrella` | demons | `word`, `kinds` (quote optional) + labels. |
| `feed` | demons | `states` (`feeds` true/false), `quote` + labels. Nothing saved. |


### The Path, Drawn (v0.49.0)
`content/focus/drawn.json` is a picture book: one page at a time, each with a crayon drawing (SVG, in `src/features/drawn/`), one or more of his quotes, a "try it" box and a small interaction. Its only page sections are `drawn` and `journal`, so its `cards`, `practices` and `ready_when` lists are empty; a list may be empty only when its section isn't in `page.layout` (checked by `checkStageRules`).

| Field in `page.sections.drawn` | What it is |
|---|---|
| `heading`, `status` ("Page {i} of {n}"), `back`, `next`, `restart` | Book labels. |
| `pages[]` | `{ id, label, part, heading, quotes[], note?, try?: { title, text }, care?, flag?, link?: { to, text }, ui: { … }, items?, steps?, spirits?, after? }`. `id` is the page kind (see `DRAWN_KINDS` in `drawnStore.ts`; `kinds.ts` maps each to its drawing). `label` describes the drawing for screen readers. `ui` holds that page's button and status labels. |
| `steps[]` (way in) | `{ heading, quote? or summary + summary_src, note?, try }`: one per "Step in". |
| `spirits[]` (lampstand) | `{ name, quote, note? }`, in Isaiah 11:2 order. The lamp colours are the book's own key (`SPIRIT_COLOURS`), not his teaching, and the page says so. |

Saved on the device: `drawn:page` (the page you're on), `drawn:lamps` (seven booleans), `drawn:visited`.

### The Cloud of Witnesses (`content/focus/witnesses.json`)
Its page sections are `care`, `witnesses` and `journal`. `page.sections.witnesses` holds `heading`, `lead`, `ui` (every label), `evidence` (labels for `own`, `witnesses`, `church`, `legend`, `nelson`, `scripture`), `marks` (labels for `ok`, `no`, `claim`, `his`, `legend`), `rows[]` (`historical`, `biblical`, `living`), `gift_list[]` (`{ id, label }`) and `people[]`.

| Field in `people[]` | What it is |
|---|---|
| `slug`, `row`, `name`, `years`, `place`, `blurb` | Who; `years`/`place` may be empty when unknown. |
| `gifts[]` | Ids from `gift_list` (shown as tags, used by the filter). |
| `portrait?` | `{ file, alt, author, licence, date, source, note? }`; the file is in `public/art/witnesses/`, `source` its Commons page. |
| `says[]` | `{ quote, note? }`: his words, verbatim and checked; `note` for "Shown as captioned". |
| `abilities[]` | `{ title, evidence, text }`. |
| `health?`, `story`, `flags[]` (`{ mark, text }`), `deeper[]` (`{ label, url }`, https only). |

Living teachers carry only his quotes and one neutral line: no portrait, abilities, story or flags (enforced by `src/content/witnessRules.ts`). `#/witnesses/<slug>` opens a card.

### Password screens: how to get the password (v0.50.0)
`site.json` → `ui.members.how` and `ui.healing.how` (optional): `{ heading, text, link_label, url }`, shown under the sign-in form before unlocking. Say who the area is for and where the password is given. Never put a password, a hint, or a private invite link here.
