/** Works out the colour of each part of the window from the vault's colour, the look and the theme. */

import { contrast, inkFor, mix } from "./colour.ts";
import type { Elements } from "./looks.ts";
import { fromOklch, toOklch, vary, type Variation } from "./oklch.ts";

/** Readable text needs this contrast (WCAG AA). */
export const READABLE = 4.5;

export interface Surface {
  bg: string;
  /** Text and icons. */
  ink: string;
  /** Secondary text, still readable. */
  muted: string;
  /** Background of a hovered or selected item. Further from the ink than `bg`, so text on it stays readable. */
  hover: string;
}

export interface Theme {
  /** The theme's sidebar background. */
  surface: string;
  /** The theme's note background. */
  note: string;
  /** The theme's shade on the line being edited, if it has one. Links must read on it too. */
  line?: string;
}

/** The parts that get a background and text colours of their own, in the order they are worked out. */
export const SURFACE_NAMES = ["title-bar", "ribbon", "left-sidebar", "right-sidebar", "status-bar", "vault-name", "active-tab"] as const;
export type SurfaceName = (typeof SURFACE_NAMES)[number];

export interface Shades {
  surfaces: Partial<Record<SurfaceName, Surface>>;
  /** The edge line, dividers and badge. */
  plain: string;
  /** Links and checkboxes, readable on the note, and the tick on a checkbox. */
  accent: string;
  accentInk: string;
}

/** Links aim a little higher, because themes often tint the line being edited without saying so. */
const LINK_READABLE = 4.8;

const TINT = 0.42;
const DIM = 0.6;

export function shadesFor(color: string, elements: Elements, variation: Variation, theme: Theme, dim: boolean): Shades {
  // Variation only helps when neighbouring parts are coloured, which is when a sidebar is.
  const varied = elements.leftSidebar !== "off" || elements.rightSidebar !== "off";
  const strip = varied ? vary(color, variation, -0.5) : color;
  const sidebar = vary(color, variation, variation === "hue" ? 0.5 : -0.5);
  const fade = (hex: string) => (dim ? mix(hex, theme.surface, DIM) : hex);

  const surfaces: Shades["surfaces"] = {};
  const add = (name: SurfaceName, level: "off" | "tint" | "solid", hex: string) => {
    if (level !== "off") surfaces[name] = surface(fade(level === "tint" ? mix(hex, theme.surface, TINT) : hex));
  };
  add("title-bar", elements.titleBar, color);
  add("ribbon", elements.ribbon, strip);
  add("left-sidebar", elements.leftSidebar, sidebar);
  add("right-sidebar", elements.rightSidebar, sidebar);
  add("status-bar", elements.statusBar, strip);
  if (elements.vaultName === "solid") add("vault-name", "solid", color);
  // On a coloured title bar the active tab needs a shade of its own to stand out.
  if (elements.activeTab) add("active-tab", "solid", elements.titleBar === "off" ? color : vary(color, "value", -1));

  const accent = readableOn(color, [theme.note, theme.surface, ...(theme.line ? [theme.line] : [])], LINK_READABLE);
  return { surfaces, plain: fade(color), accent, accentInk: inkFor(accent) };
}

export function surface(bg: string): Surface {
  const ink = inkFor(bg);
  let muted = ink;
  for (let share = 0.95; share >= 0.7; share -= 0.05) {
    const softer = mix(ink, bg, share);
    if (contrast(softer, bg) < READABLE) break;
    muted = softer;
  }
  return { bg, ink, muted, hover: mix(ink === "#ffffff" ? "#000000" : "#ffffff", bg, 0.2) };
}

/** `color` made just light or dark enough to read on all of `backgrounds`. */
export function readableOn(color: string, backgrounds: string[], target = READABLE): string {
  const { l, c, h } = toOklch(color);
  const step = inkFor(backgrounds[0]) === "#ffffff" ? 0.01 : -0.01;
  let result = color;
  for (let i = 1; i <= 100 && backgrounds.some((bg) => contrast(result, bg) < target); i++) {
    result = fromOklch({ l: l + i * step, c, h });
  }
  return result;
}
