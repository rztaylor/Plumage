# Architecture

- TypeScript, bundled by esbuild to `main.js` (gitignored).
- `src/core/`: pure logic, no DOM or Obsidian imports, unit tested. `src/painter.ts`: applies colours to each window. `src/titles.ts`: keeps each window's title in the chosen order by watching `document.title`, never by wrapping Obsidian's functions. `src/main.ts`: entry, wiring only.
- Any private Obsidian or Electron lookup goes in one guarded adapter file, `src/obsidian.ts`. It holds two: the vault's id (`app.appId`) and `window.localStorage`, the store all vault windows share. `src/sharing.ts` is its only user.
- Shared between vaults on one computer (see "Sharing between vaults" in the spec): keys `plumage-vault-<id>`, `plumage-saved` and `plumage-window-title` in `window.localStorage`, written as `src/core/shared.ts` says. `data.json` stays the truth for a vault; hold nothing there that names a vault.
- Obsidian's body classes `is-focused`, `theme-dark` and `show-ribbon` are read directly (`painter.ts`, `settingsTab.ts`). They are not private lookups: themes style against them, so they are as stable as Obsidian's CSS.
- The UI files (`askModal.ts`, `commands.ts`, `pickers.ts`, `selector.ts`, `settingsTab.ts`) take the plugin as a type-only import from `main.ts` and change settings only through its methods; `main.boundary.md` lists them.
- Boundary documents: `BOUNDARY.md` per `src/` subfolder, `<name>.boundary.md` for standalone files. Exempt: `scripts/`, `test/`.
- Storage: Obsidian's `data.json`, which is per vault and travels with the vault if plugin settings are synced. Its `favourites` is the vault's copy of the shared saved colours.
- Styling: CSS classes and properties use the `plumage-` prefix. Paint Obsidian's title bar, ribbon and status bar directly, setting background and text in the same rule, with `!important` so they win over any theme (one declaration per property and value, as the directory counts each); see "Surfaces are painted directly" and "Plumage forces its colours" in `docs/dev/decisions.md`. No selectors for a named theme.
- Each window's `plumage` classes and `--plumage-*` values go on its `<html>` element, never the body: Obsidian copies the main window's body classes and style into popouts and the Settings window. Rules in `styles.css` select `:root.plumage… > body`. See the two 2026-12-19 entries in `docs/dev/decisions.md`.
- Code sets styles only through CSS custom properties (`--plumage-…`) with `setCssProps`, never a plain property: the directory's scan rejects that even for computed values. `node scripts/obsidian-lint.mjs` checks it.
