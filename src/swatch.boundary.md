# swatch.ts

Purpose: the named colour button shared by the settings page and the dialog.

Owns: building one button, with readable text and a tooltip.

Does not own: which colours are offered or what pressing one does (the callers).

Imports `core/colour.ts`. Imported by `settingsTab.ts` and `askModal.ts`.
