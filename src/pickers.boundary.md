# pickers.ts

Purpose: the searchable lists for choosing a colour or a look.

Owns: what each list offers, its order and how a row looks.

Does not own: the commands that open them (`commands.ts`), applying the choice (`main.ts`).

Imports from `core/`, and the plugin type from `main.ts` (calls `settings`, `update`, `setColor`). Imported by `commands.ts`.
