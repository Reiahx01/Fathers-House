# Content guide

All visible words live in `content/`. Code never contains copy.

## Files
| File | Holds |
|---|---|
| `site.json` | Site name, teacher, UI labels (`ui.session`, `ui.journal`, `ui.video`, `ui.glossary`), footer, About |
| `glossary.json` | Terms: `term`, `plain`, optional `bridges` (`church`, `other_path`), optional `quote`, `match` (words that link to it) |
| `public-sources.json` | `{ youtube_id, title }` for every public video the site may reference |
| `stages/stage-N.json` | One stage: intro, cards, practices, ready-when, journal prompts, safety line, page copy |

## The quote object
```json
{ "text": "exact words", "video_title": "…", "youtube_id": "11-char id", "start": "6:24", "start_s": 384, "confirmed": true }
```
- `text` is verbatim from the captions. Never edit it for style.
- `start` / `start_s` are where his words begin.
- `confirmed` is set to `true` only by a person who checked it.

## A practice
```json
{ "id": "p0-sit", "title": "…", "why": "…", "what_came": "…", "quote": { … },
  "sources": [{ "youtube_id": "…" }],
  "short":  { "minutes": 5,  "steps": [{ "text": "…" }, { "text": "…", "timer": "1:00" }] },
  "deeper": { "minutes": 20, "steps": [{ "text": "…", "timer": "7:00", "phase": "talk" }] } }
```
- `timer` is optional (`m:ss`). `phase` is optional: `talk` or `listen` (shows the talk → listen bar).

## Checking your change
`npm run validate` reports every problem with its path, e.g. `stage-0.practices[1].short.steps[2].timer: does not match …`.
