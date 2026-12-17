# Architecture

- TypeScript, bundled by esbuild to `main.js` (gitignored).
- `src/core/`: pure logic, no DOM or Obsidian imports, unit tested. `src/main.ts`: entry, wiring only.
- Any private Obsidian or Electron lookup goes in one guarded adapter file, `src/obsidian.ts`, when first needed.
- Boundary documents: `BOUNDARY.md` per `src/` subfolder, `<name>.boundary.md` for standalone files. Exempt: `scripts/`, `test/`.
- Storage: Obsidian's `data.json`, which is per vault and travels with the vault if plugin settings are synced.
- Styling: CSS classes and properties use the `plumage-` prefix. Paint Obsidian's title bar, ribbon and status bar directly, setting background and text in the same rule; see "Surfaces are painted directly" in `docs/dev/decisions.md`.
