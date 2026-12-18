# miniWindow.ts

Purpose: the small picture of the window on the settings page's look and part cards.

Owns: building one picture from the parts a look colours, a colour, the variation and the theme's backgrounds.

Does not own: the shades (`core/shades.ts`), measuring the theme (`painter.ts`, called by `settingsTab.ts`), the cards around the pictures or when they are redrawn (`settingsTab.ts`), the picture's CSS (`styles.css`).

Imports from `core/`. Imported by `settingsTab.ts`.
