# settingsTab.ts

Purpose: Plumage's page in Obsidian's settings.

Owns: the rows, swatches and look cards, their wording, and keeping the open page up to date in place.

Does not own: what a setting means or how it is checked (`core/`), applying or saving a change (`main.ts`), colouring the window (`painter.ts`).

Imports from `core/`, `readTheme` from `painter.ts`, `swatch.ts`, and the plugin type from `main.ts` (calls `settings`, `update`, `setColor`, `setRandomColor`, `saveFavourite`, `removeFavourite`, `setElement`, `openSelector`). Imported by `main.ts`.
