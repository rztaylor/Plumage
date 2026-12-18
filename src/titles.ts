import { retitle, type TitleOrder } from "./core/title";

interface Titled {
  observer: MutationObserver;
  /** The title as Obsidian last wrote it. */
  theirs: string;
  /** The title as Plumage last wrote it, or null if it has not changed this window's title. */
  ours: string | null;
}

/**
 * Keeps each window's title in the order the user chose. Obsidian writes the title again whenever the open note
 * changes, so each window's title is watched and put in order after it. Taking a window out gives back the title
 * Obsidian wrote.
 */
export class Titles {
  private windows = new Map<Document, Titled>();

  constructor(private vault: () => string, private order: () => TitleOrder) {}

  add(doc: Document) {
    if (this.windows.has(doc)) return;
    const observer = new MutationObserver(() => this.apply(doc));
    // The whole head, because the title element may be replaced rather than have its text changed.
    observer.observe(doc.head, { childList: true, characterData: true, subtree: true });
    this.windows.set(doc, { observer, theirs: doc.title, ours: null });
    this.apply(doc);
  }

  remove(doc: Document) {
    const state = this.windows.get(doc);
    if (!state) return;
    state.observer.disconnect();
    // Only if the title is still ours: something else may have set it since.
    if (state.ours !== null && doc.title === state.ours) doc.title = state.theirs;
    this.windows.delete(doc);
  }

  removeAll() {
    for (const doc of [...this.windows.keys()]) this.remove(doc);
  }

  applyAll() {
    for (const doc of this.windows.keys()) this.apply(doc);
  }

  private apply(doc: Document) {
    const state = this.windows.get(doc);
    if (!state) return;
    // A title that is not the one Plumage wrote is news from Obsidian, or from another plugin.
    if (doc.title !== state.ours) state.theirs = doc.title;
    const wanted = retitle(state.theirs, this.vault(), this.order());
    state.ours = wanted === state.theirs ? null : wanted;
    // Writing wakes the observer again, so only when there is something to change.
    if (doc.title !== wanted) doc.title = wanted;
  }
}
