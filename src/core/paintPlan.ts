/** Turns the settings into the switches and values `styles.css` responds to. Their names are the contract with it. */

import { elementsOf, type Settings } from "./settings.ts";
import { shadesFor, SURFACE_NAMES, type Surface, type Theme } from "./shades.ts";

export interface PaintPlan {
  /** Classes for the window's <html> element. */
  classes: string[];
  /** Custom properties for the window's <html> element. */
  props: Record<string, string>;
}

const SURFACE_PARTS = ["bg", "ink", "muted", "hover"] as const satisfies readonly (keyof Surface)[];

/** Every class a plan can hold. Each needs a rule in `styles.css`, which a test checks. */
export const PAINT_CLASSES: readonly string[] = [
  "plumage",
  ...SURFACE_NAMES.map((name) => `plumage-${name}`),
  "plumage-edge",
  "plumage-edge-glow",
  "plumage-vault-badge",
  "plumage-dividers",
  "plumage-links",
];

/** Every custom property a plan can hold. */
export const PAINT_PROPS: readonly string[] = [
  "--plumage-plain",
  "--plumage-accent",
  "--plumage-accent-ink",
  ...SURFACE_NAMES.flatMap((name) => SURFACE_PARTS.map((part) => `--plumage-${name}-${part}`)),
];

/**
 * What to put on a window, or null when it is not coloured: Plumage is off or the vault has no colour.
 * `theme` is only asked for when the window is coloured, so an uncoloured window is never measured.
 */
export function paintPlan(settings: Settings, theme: () => Theme, focused: boolean): PaintPlan | null {
  if (!settings.on || !settings.color) return null;
  const elements = elementsOf(settings);
  const shades = shadesFor(settings.color, elements, settings.variation, theme(), settings.dimUnfocused && !focused);

  const classes = ["plumage"];
  const props: Record<string, string> = {
    "--plumage-plain": shades.plain,
    "--plumage-accent": shades.accent,
    "--plumage-accent-ink": shades.accentInk,
  };
  for (const name of SURFACE_NAMES) {
    const surface = shades.surfaces[name];
    if (!surface) continue;
    classes.push(`plumage-${name}`);
    for (const part of SURFACE_PARTS) props[`--plumage-${name}-${part}`] = surface[part];
  }
  if (elements.edge !== "off") classes.push("plumage-edge");
  if (elements.edge === "glow") classes.push("plumage-edge-glow");
  if (elements.vaultName === "badge") classes.push("plumage-vault-badge");
  if (elements.dividers) classes.push("plumage-dividers");
  if (elements.links) classes.push("plumage-links");
  return { classes, props };
}
