# Contributing

Thanks for helping. This is a small, careful project: please read the rules below and [AGENTS.md](AGENTS.md).

## Workflow
1. Make a branch from `main`.
2. Make one focused change.
3. Run `npm run check` (lint, type check, tests, build).
4. Open a pull request using the template. CI runs the same checks; merging to `main` publishes the site.

## Content changes
- All words live in `content/`. See [docs/CONTENT.md](docs/CONTENT.md) for every field.
- A new quote must be checked word-for-word against the video's captions, with its start time.
- A new video must be **public** on his channel and added to `content/public-sources.json` by the maintainer.

## Code changes
- React + TypeScript (strict). No HTML strings, no network calls, no new dependencies without approval.
- Put pure logic in its own module and add a test in `tests/unit/`.
- New UI must pass the accessibility test (`tests/a11y.test.tsx`) and work with a keyboard only.
- Keep the Content-Security-Policy in `csp.ts` as strict as it is.

## Updating without git
The maintainer works without git: a full copy of the site is zipped and uploaded through github.com as
`_incoming/site.zip`. The **Sync from upload** workflow (`.github/workflows/sync.yml`) replaces the tree with it,
creates the lockfile if needed, commits, and starts CI. Workflow files themselves are always edited directly on github.com.

## Commit messages
Use a short imperative summary, e.g. `Add talk/listen bar to waiting-room practice`, with a body explaining why.
