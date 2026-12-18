import type { Elements } from "./core/looks";
import type { Variation } from "./core/oklch";
import { shadesFor, type Theme } from "./core/shades";

const PARTS = ["title-bar", "ribbon", "left-sidebar", "note", "right-sidebar", "status-bar"] as const;

/** Draws a small picture of the window in `picture`, coloured by the same rules as the real one. Replaces what was there. */
export function drawMiniWindow(picture: HTMLElement, elements: Elements, color: string, variation: Variation, theme: Theme) {
  const shades = shadesFor(color, elements, variation, theme, false);
  picture.empty();
  picture.setCssProps({ "--plumage-mini-surface": theme.surface, "--plumage-mini-note": theme.note });
  for (const part of PARTS) {
    const el = picture.createDiv(`plumage-mini-${part}`);
    const surface = part === "note" ? undefined : shades.surfaces[part];
    if (surface) el.setCssProps({ "--plumage-mini-fill": surface.bg });
    if (part === "note" && elements.links) el.createDiv("plumage-mini-link").setCssProps({ "--plumage-mini-fill": shades.accent });
    if (part === "left-sidebar" && elements.vaultName !== "off") {
      el.createDiv(`plumage-mini-${elements.vaultName}`).setCssProps({ "--plumage-mini-fill": shades.plain });
    }
  }
  const tab = shades.surfaces["active-tab"];
  if (tab) picture.createDiv("plumage-mini-tab").setCssProps({ "--plumage-mini-fill": tab.bg });
  picture.toggleClass("plumage-mini-dividers", elements.dividers);
  picture.setCssProps({ "--plumage-mini-divider": shades.plain });
  if (elements.edge !== "off") picture.createDiv(`plumage-mini-edge plumage-mini-${elements.edge}`).setCssProps({ "--plumage-mini-fill": shades.plain });
}
