# Contributing

Thanks for helping. This is a small, careful project: please read the rules below and [AGENTS.md](AGENTS.md).

## Workflow
1. Make a branch from `main`.
2. Make one focused change.
3. Run `npm run check` (content validation, safety scan, unit tests).
4. Open a pull request using the template. CI runs the same checks.

## Content changes
- All words live in `content/`. See [docs/CONTENT.md](docs/CONTENT.md) for every field.
- A new quote must be checked word-for-word against the video's captions, with its start time.
- A new video must be **public** on his channel and added to `content/public-sources.json` by the maintainer.

## Code changes
- No dependencies, no build step, no HTML strings. Use `src/core/dom.js`.
- Put pure logic in its own module and add a test in `tests/`.
- Keep the Content-Security-Policy in `index.html` as strict as it is.

## Commit messages
Use a short imperative summary, e.g. `Add talk/listen bar to waiting-room practice`, with a body explaining why.
