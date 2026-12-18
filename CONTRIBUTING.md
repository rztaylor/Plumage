# Contributing to Plumage

You need Node.js 24 or later and Obsidian. Run `npm ci`, then `npm run dev` to rebuild `main.js` on every change.

Before opening a pull request, run `npm test`, `npm run build` and `node scripts/obsidian-lint.mjs`.

- Work on a branch, one change per pull request.
- Pure logic goes in `src/core/`, with tests in `test/`.
- Include light and dark screenshots for any visible change.
- Update `CHANGELOG.md` (under Unreleased) when behaviour changes.
- When the look of Plumage changes, retake the pictures as `docs/media/README.md` describes, then run `node scripts/render-media.mjs`.

By contributing you agree that your work is released under the [MIT licence](LICENSE).
