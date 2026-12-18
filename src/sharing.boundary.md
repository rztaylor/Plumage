# sharing.ts

Purpose: what this vault tells the other vaults on this computer, and learns from them.

Owns: when the vault's colour entry is written and removed, reading the colours other vaults use, deleting the entries of vaults not opened for six months, joining and editing the shared saved colours, reading and setting the shared order of names in window titles, and saying what a storage event from another vault changed.

Does not own: the text of an entry or the list, which entries are stale, and the rule for joining the list (`core/shared.ts`); reaching the store (`obsidian.ts`); choosing a colour that keeps clear (`core/random.ts`); the vault's settings and saving them (`main.ts`).

Imports `core/` and `obsidian.ts`. Imported by `main.ts` only.
