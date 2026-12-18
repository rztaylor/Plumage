import type { App } from "obsidian";
import type { Settings } from "./core/settings";
import { ENTRY_PREFIX, entryFor, joinSaved, othersColours, readSaved, SAVED_KEY, staleKeys, TITLE_KEY, writeSaved } from "./core/shared";
import { readOrder, sharedOrder, type TitleOrder } from "./core/title";
import { sharedStore, vaultId } from "./obsidian";

/** Where this vault remembers, on this computer only, which shared list of saved colours it has joined. */
const JOINED_KEY = "plumage-saved-list";

/**
 * What this vault tells the other vaults on this computer, and learns from them: the colour each uses and the saved
 * colours they share. The vault's own settings file stays the truth about the vault; what is stored here is a copy
 * that is written again whenever the vault opens. If the store cannot be reached, every method quietly finds nothing.
 */
export class Sharing {
  /** This vault's key, or null if Obsidian did not say which vault this is. Then it reads but never writes an entry. */
  private own: string | null;

  constructor(private app: App) {
    const id = vaultId(app);
    this.own = id ? ENTRY_PREFIX + id : null;
  }

  /** Notes the vault's colour for other vaults, or removes the note while the vault shows none. */
  announce({ on, color }: Settings) {
    if (!this.own) return;
    if (!on || !color) {
      if (sharedStore.get(this.own) !== null) sharedStore.remove(this.own);
      return;
    }
    const entry = entryFor(color, new Date());
    // Writing wakes every other open vault, so not unless something changed.
    if (sharedStore.get(this.own) !== entry) sharedStore.set(this.own, entry);
  }

  /** The colours other vaults use. */
  taken(): string[] {
    return othersColours(sharedStore.all(ENTRY_PREFIX), this.own, new Date());
  }

  /** Deletes the entries of vaults not opened for six months, so a vault that is gone does not hold its colour for ever. */
  forgetStale() {
    for (const key of staleKeys(sharedStore.all(ENTRY_PREFIX), this.own, new Date())) sharedStore.remove(key);
  }

  /**
   * The saved colours this vault should show: the shared list, with this vault's own added the first time it meets
   * that list. Called as the vault opens and whenever the list or the vault's settings file changes under it.
   */
  joinSaved(own: readonly string[]): string[] {
    const joined: unknown = this.app.loadLocalStorage(JOINED_KEY);
    const { list, write } = joinSaved(readSaved(sharedStore.get(SAVED_KEY)), own, typeof joined === "string" ? joined : null, String(Date.now()));
    if (write && !sharedStore.set(SAVED_KEY, writeSaved(list))) return [...own];
    if (joined !== list.id) this.app.saveLocalStorage(JOINED_KEY, list.id);
    return list.colours;
  }

  /**
   * Changes the saved colours for every vault and returns the new list. The change is made to the list as it stands
   * now, so it does not undo one made in another vault a moment ago. `own` is used if there is no list.
   */
  editSaved(own: readonly string[], edit: (colours: readonly string[]) => string[]): string[] {
    const shared = readSaved(sharedStore.get(SAVED_KEY));
    const colours = edit(shared?.colours ?? own);
    const id = shared?.id ?? String(Date.now());
    if (sharedStore.set(SAVED_KEY, writeSaved({ id, colours }))) this.app.saveLocalStorage(JOINED_KEY, id);
    return colours;
  }

  /** The order of names in window titles that every vault uses. `own` is this vault's copy, used if none is stored. */
  titleOrder(own: TitleOrder): TitleOrder {
    const { order, write } = sharedOrder(readOrder(sharedStore.get(TITLE_KEY)), own);
    if (write) sharedStore.set(TITLE_KEY, order);
    return order;
  }

  /** Chooses the order of names for every vault. */
  setTitleOrder(order: TitleOrder) {
    sharedStore.set(TITLE_KEY, order);
  }

  /** What another vault changed, if the event is one of ours. Our own changes do not come back as events. */
  changed(event: StorageEvent): "nothing" | "shared" | "own" {
    if (!sharedStore.owns(event)) return "nothing";
    // No key means the whole store was emptied.
    if (event.key === null) return "own";
    if (event.key === SAVED_KEY || event.key === TITLE_KEY) return "shared";
    // Another vault's colour needs nothing done: the colours are read afresh at each random draw.
    return event.key === this.own && event.newValue === null ? "own" : "nothing";
  }
}
