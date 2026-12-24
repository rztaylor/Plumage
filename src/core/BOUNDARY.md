# core

Purpose: pure logic, unit tested in `test/`.

Owns: colour parsing (hex, and the forms a browser reports a computed colour in), variation and contrast, random and preset colours, how alike two colours are, the text of what vaults share (each vault's entry and the saved list) and the rule for joining that list, what each look colours and the shade each part gets, the classes and custom properties that say so to `styles.css`, the order of the names in a window's title, settings defaults and sanitising, whether something thrown means the person called an action off.

Does not own: the DOM, CSS injection, Obsidian APIs, saving settings.

Imports nothing from `obsidian`, Electron or other `src/` folders.
