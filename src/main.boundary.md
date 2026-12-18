# main.ts

Purpose: the plugin entry. Wires settings, commands and effects into Obsidian's lifecycle.

Owns: load and unload order, and registering everything through the plugin so unloading undoes it.

Does not own: colour maths or settings rules (`core/`), what is shared with other vaults and how (`sharing.ts`), window titles (`titles.ts`).

Imports from any folder. The UI files import its `PlumagePlugin` type only (`askModal.ts`, `commands.ts`, `pickers.ts`, `selector.ts`, `settingsTab.ts`), never its code.

Methods the UI files may call: `settings` (read only), `update`, `setColor`, `setRandomColor`, `saveFavourite`, `removeFavourite`, `setTitleOrder`, `setElement`, `openSelector` and `preview`. Every change to settings goes through these, so saving and repainting stay in one place.
