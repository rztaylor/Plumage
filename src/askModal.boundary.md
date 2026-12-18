# askModal.ts

Purpose: ask which colour a vault without one should have.

Owns: the dialog's layout and wording.

Does not own: when to ask (`core/settings.ts` and `main.ts`), applying the choice (`main.ts`), how a swatch looks (`swatch.ts`, `styles.css`).

Imports from `core/` and `swatch.ts`. Imported by `main.ts`.
