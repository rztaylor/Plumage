# obsidian.ts

Purpose: the one place for anything Obsidian does not promise.

Owns: reading the vault's id, and reading and writing `window.localStorage`, the store every vault window on this computer shares. Each is guarded: a failure gives null or nothing, never an error.

Does not own: what is stored or what it means (`core/shared.ts`, `sharing.ts`).

Imports the `App` type only. Imported by `sharing.ts` only.
