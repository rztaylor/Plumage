# settingsTab.ts

Purpose: Plumage's page in Obsidian's settings.

Owns: the rows, swatches and look cards, their wording, and keeping the open page up to date in place.

Does not own: what a setting means or how it is checked (`core/`), applying or saving a change (`main.ts`), colouring the window (`painter.ts`).

Imports from `core/` and `readTheme` from `painter.ts`. Imported by `main.ts`.
