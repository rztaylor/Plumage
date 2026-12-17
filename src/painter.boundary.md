# painter.ts

Purpose: colours each open window to match the settings, and undoes it.

Owns: the `plumage` classes and custom properties on each window's body, reading the theme's backgrounds, and repainting when a window gains or loses focus.

Does not own: which parts a look colours or what shade they get (`core/`), the CSS rules (`styles.css`), saving settings.

Imports from `core/`. Imported by `main.ts`.
