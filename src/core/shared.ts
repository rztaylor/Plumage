/**
 * What vaults on one computer tell each other: the colour each uses, and the colours the user saved. The text formats
 * live here; `sharing.ts` reads and writes the store.
 */

import { parseHex } from "./colour.ts";

/** One key for each vault, so two vaults saving at once cannot overwrite each other. The vault's id follows. */
export const ENTRY_PREFIX = "plumage-vault-";
export const SAVED_KEY = "plumage-saved";
/** The order of names in window titles, one choice for every vault. */
export const TITLE_KEY = "plumage-window-title";

/** A vault not opened for this long is forgotten: it was probably deleted or moved. If it opens again it says its colour again. */
export const STALE_DAYS = 180;

const DAY = 86400000;

/** A vault's colour and the day it was last open. Nothing that says which vault it is. */
export interface Entry {
  color: string;
  /** `yyyy-mm-dd`, so an open vault writes at most once a day. */
  seen: string;
}

export function entryFor(color: string, now: Date): string {
  const entry: Entry = { color, seen: now.toISOString().slice(0, 10) };
  return JSON.stringify(entry);
}

/** The entry, or null for anything else: any plugin in any vault can write to this store. */
export function readEntry(raw: string | null): Entry | null {
  const value = parse(raw);
  if (!value || typeof value.color !== "string" || typeof value.seen !== "string") return null;
  const color = parseHex(value.color);
  if (!color || !/^\d{4}-\d{2}-\d{2}$/.test(value.seen) || Number.isNaN(Date.parse(value.seen))) return null;
  return { color, seen: value.seen };
}

/** The colours of the other vaults opened lately, each once. `own` is this vault's key, or null if it has none. */
export function othersColours(entries: ReadonlyMap<string, string>, own: string | null, now: Date): string[] {
  const colours = new Set<string>();
  const today = Date.parse(now.toISOString().slice(0, 10));
  for (const [key, raw] of entries) {
    const entry = key === own ? null : readEntry(raw);
    if (entry && today - Date.parse(entry.seen) <= STALE_DAYS * DAY) colours.add(entry.color);
  }
  return [...colours];
}

/** The keys of other vaults' entries that are older than `STALE_DAYS`, to be deleted. Anything unreadable is left alone: it may not be ours. */
export function staleKeys(entries: ReadonlyMap<string, string>, own: string | null, now: Date): string[] {
  const today = Date.parse(now.toISOString().slice(0, 10));
  return [...entries].filter(([key, raw]) => {
    const entry = key === own ? null : readEntry(raw);
    return entry !== null && today - Date.parse(entry.seen) > STALE_DAYS * DAY;
  }).map(([key]) => key);
}

/** The saved colours every vault shares. `id` names this list, so a vault can tell a list it has joined from a new one. */
export interface SavedList {
  id: string;
  colours: string[];
}

export function writeSaved(list: SavedList): string {
  return JSON.stringify(list);
}

/** The list, without anything that is not a colour, or null if there is none to read. */
export function readSaved(raw: string | null): SavedList | null {
  const value = parse(raw);
  if (!value || typeof value.id !== "string" || !Array.isArray(value.colours)) return null;
  const colours = value.colours.map((c: unknown) => (typeof c === "string" && /^#[0-9a-f]{6}$/.test(c) ? c : null)).filter((c) => c !== null);
  return { id: value.id, colours: [...new Set(colours)] };
}

/**
 * What a vault does about the shared list as it opens. `own` is the vault's copy of its saved colours and `joined`
 * the id of the list it last joined, if any. A vault that has joined this list takes it as it is, so a colour removed
 * in another vault stays removed. One that has not (it predates sharing, or the store was emptied and begun again)
 * adds its own colours. `write` says whether the list needs storing.
 */
export function joinSaved(shared: SavedList | null, own: readonly string[], joined: string | null, newId: string): { list: SavedList; write: boolean } {
  if (!shared) return { list: { id: newId, colours: [...own] }, write: true };
  if (shared.id === joined) return { list: shared, write: false };
  const missing = own.filter((color) => !shared.colours.includes(color));
  if (missing.length === 0) return { list: shared, write: false };
  return { list: { id: shared.id, colours: [...shared.colours, ...missing] }, write: true };
}

function parse(raw: string | null): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
