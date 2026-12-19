# Contributing to Plumage

You need Node.js 24 or later and Obsidian. Run `npm ci`, then `npm run dev` to rebuild `main.js` on every change.

## Trying it in Obsidian

`test-vault/` and the demo vaults in `media-vaults/` open in Obsidian with Plumage turned on. Put the plugin in them first:

1. `npm run build`.
2. `npm run vaults`. This puts `main.js`, `manifest.json` and `styles.css` into `.obsidian/plugins/plumage/` in `test-vault` and in each media vault. Git ignores those folders.
3. In Obsidian, open the folder as a vault.

- macOS and Linux: the files are symbolic links to the repository's own, so each rebuild shows the next time Obsidian loads the plugin.
- Windows: the files are copies, because symbolic links need Developer Mode or an administrator. Run `npm run vaults` again after each build, or keep `npm run vaults -- --watch` running beside `npm run dev`. With Developer Mode on, `npm run vaults -- --link` makes links instead.

Git checks out text files with LF line endings on every system (see `.gitattributes`), as Obsidian writes them, so opening a vault does not show its files as changed. A Windows clone made before `.gitattributes` was added still has CRLF files; clone again to get LF ones.

## Pull requests

Before opening a pull request, run `npm test`, `npm run build` and `node scripts/obsidian-lint.mjs`.

- Work on a branch, one change per pull request.
- Pure logic goes in `src/core/`, with tests in `test/`.
- Include light and dark screenshots for any visible change.
- Update `CHANGELOG.md` (under Unreleased) when behaviour changes.
- When the look of Plumage changes, retake the pictures as `docs/media/README.md` describes, then run `node scripts/render-media.mjs`.

By contributing you agree that your work is released under the [MIT licence](LICENSE).
