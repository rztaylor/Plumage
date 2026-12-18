/** The order of the names in a window's title. Obsidian's own is "page - vault - version". */

export const TITLE_ORDERS = ["page-vault-version", "vault-page-version", "vault-page", "page-vault"] as const;
export type TitleOrder = (typeof TITLE_ORDERS)[number];

/** Obsidian's own order: with this, Plumage leaves titles alone. */
export const OBSIDIANS_ORDER: TitleOrder = "page-vault-version";

const SEPARATOR = " - ";

export interface TitleParts {
  /** The open note or view, or "" when the window shows none. */
  page: string;
  /** "Obsidian" and its version number, as Obsidian wrote it. */
  version: string;
}

/**
 * The parts of a title Obsidian wrote: "page - vault - Obsidian 1.2.3", or "vault - Obsidian 1.2.3" with no page.
 * Returns null for anything else, such as a title another plugin has rewritten, so that it can be left alone.
 */
export function splitTitle(title: string, vault: string): TitleParts | null {
  const tail = vault + SEPARATOR;
  // The last place the vault's name stands, because a page's name may hold the same words.
  const at = title.lastIndexOf(SEPARATOR + tail);
  const page = at >= 0 ? title.slice(0, at) : "";
  if (at < 0 && !title.startsWith(tail)) return null;
  const version = title.slice(at >= 0 ? at + SEPARATOR.length + tail.length : tail.length);
  return /^Obsidian( |$)/.test(version) ? { page, version } : null;
}

/** Obsidian's title with its names in another order. One that is not Obsidian's own comes back unchanged. */
export function retitle(title: string, vault: string, order: TitleOrder): string {
  const parts = order === OBSIDIANS_ORDER ? null : splitTitle(title, vault);
  if (!parts) return title;
  const names = { page: parts.page, vault, version: parts.version };
  return order
    .split("-")
    .map((name) => names[name as keyof typeof names])
    .filter((text) => text !== "")
    .join(SEPARATOR);
}
