# selector.ts

Purpose: the dialog for picking any colour by eye, or as RGB, HSV or hex.

Owns: its controls, keeping them in step, and the messages for refused values.

Does not own: conversions (`core/hsv.ts`, `core/colour.ts`), showing a colour before it is kept or saving it (`main.ts`).

Imports from `core/`, and the plugin type from `main.ts` (calls `preview`, `setColor`). Imported by `main.ts`, which opens it for the settings page and the command.
