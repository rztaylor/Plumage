import type { App } from "obsidian";

/**
 * The two things Plumage uses that Obsidian does not promise: the vault's id, and the storage every vault window on
 * this computer shares. Each is guarded, so if Obsidian changes either one the caller gets null or nothing, not an error.
 */

/** The id Obsidian gives this vault in its vault list, or null if it cannot be read. */
export function vaultId(app: App): string | null {
  const { appId } = app as { appId?: unknown };
  return typeof appId === "string" && appId !== "" ? appId : null;
}

/**
 * The store shared by all vaults. Every vault window loads from the same origin, so they share one
 * `window.localStorage`. Obsidian's own `app.saveLocalStorage` is this store with the vault's id put in front of each
 * key, which keeps a value to one vault: right for most plugins, but it cannot carry a colour from one vault to another.
 */
export const sharedStore = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  /** Every key that starts with `prefix`, with its value. */
  all(prefix: string): Map<string, string> {
    const found = new Map<string, string>();
    try {
      const store = window.localStorage;
      for (let i = 0; i < store.length; i++) {
        const key = store.key(i);
        const value = key?.startsWith(prefix) ? store.getItem(key) : null;
        if (key && value !== null) found.set(key, value);
      }
    } catch {
      // Storage is closed to us: the same as finding nothing.
    }
    return found;
  },

  /** Returns false if the value could not be stored. */
  set(key: string, value: string): boolean {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },

  remove(key: string) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Nothing to remove from.
    }
  },

  /** Whether a storage event is about this store. */
  owns(event: StorageEvent): boolean {
    try {
      return event.storageArea === window.localStorage;
    } catch {
      return false;
    }
  },
};
