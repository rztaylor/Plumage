# painter.ts

Purpose: colours each open window to match the settings, and undoes it.

Owns: putting the `plumage` classes on each window's body and its custom properties on its `<html>` element (Obsidian copies the main window's body style into other windows), and taking them off, probing the theme's backgrounds in the window, and repainting when a window gains or loses focus.

Does not own: turning a reported colour into hex (`core/reported.ts`), which classes and properties a window gets and their values (`core/paintPlan.ts`), the CSS rules (`styles.css`), saving settings.

Imports from `core/`. Imported by `main.ts`.
