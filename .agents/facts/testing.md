# Testing

- Default validation: `npm test`, `npm run build`, `node scripts/obsidian-lint.mjs` (installs its tools in a temporary folder, at the versions locked in `scripts/obsidian-lint/package-lock.json`; Dependabot keeps that lockfile current).
- Unit tests in `test/*.test.ts` cover `src/core/` only.
- Effects are checked by hand in Obsidian: light and dark, window focused and unfocused, sidebars open and collapsed, a popout window, and the Minimal, Things and Composure themes. Wait about half a second after a change before measuring colours, because themes fade them. Use `test-vault/`: run `npm run build`, then `npm run vaults`, which links the plugin into it and the media vaults (copies on Windows, so run it again after each build). Other projects also have a vault called `test-vault`, so target this one by its ID, not its name, with the `obsidian` command.
- Sharing between vaults needs two vaults open: `test-vault/` and one of `media-vaults/`. It writes `plumage-` keys to Obsidian's real storage and joins the vaults' saved colours, so back up their `data.json` first, and afterwards remove the keys and restore the files.
- Results for the 20 most downloaded themes: `docs/dev/theme-check.md`. What was checked on Windows: `docs/dev/windows-check.md`. Compare screenshot pixels as well as styles, because a theme can blend a surface with what is behind it.
- Screenshots and other evidence go on the ticket, never in the repository. The repository keeps only a written record of a check worth keeping, like `docs/dev/theme-check.md`. A machine without the board, such as the Windows one, pushes its evidence to an `evidence/PLU-xx` branch that is never merged; it is copied onto the ticket and the branch deleted.
- CI: `.github/workflows/ci.yml` runs the default validation.
