# main.ts

Purpose: the plugin entry. Wires settings, commands and effects into Obsidian's lifecycle.

Owns: load and unload order, and registering everything through the plugin so unloading undoes it.

Does not own: colour maths or settings rules (`core/`).

Imports from any folder; nothing imports it.
