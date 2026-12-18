# core

Purpose: pure logic, unit tested in `test/`.

Owns: colour parsing, variation and contrast, random and preset colours, what each look colours and the shade each part gets, settings defaults and sanitising.

Does not own: the DOM, CSS injection, Obsidian APIs, saving settings.

Imports nothing from `obsidian`, Electron or other `src/` folders.
