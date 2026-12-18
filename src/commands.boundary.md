# commands.ts

Purpose: Plumage's entries in the command palette.

Owns: command ids and names, when each is offered, and their notices. Command ids are permanent once released, because hotkeys refer to them.

Does not own: the lists some commands open (`pickers.ts`), colour maths (`core/`), applying and saving a change (`main.ts`).

Imports from `core/` and `pickers.ts`, and the plugin type from `main.ts` (calls `settings`, `update`, `setColor`, `setRandomColor`, `saveFavourite`, `openSelector`). Imported by `main.ts`.
