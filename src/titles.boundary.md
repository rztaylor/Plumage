# titles.ts

Purpose: keeps each window's title in the order the user chose, and gives Obsidian's title back.

Owns: watching each window's title, rewriting it after Obsidian writes it, and restoring Obsidian's title when a window is taken out or the plugin unloads.

Does not own: how a title is split and put together again, and which titles are Obsidian's own (`core/title.ts`); which windows exist (`main.ts`); the setting (`core/settings.ts`).

Imports `core/title.ts`. Imported by `main.ts` only.
