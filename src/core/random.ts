import { fromOklch, toOklch } from "./oklch.ts";
import { PRESETS } from "./presets.ts";

/** "presets" is the presets together with the saved colours. */
export const RANDOM_SOURCES = ["any", "presets"] as const;
export type RandomSource = (typeof RANDOM_SOURCES)[number];

/** Below this a colour reads as grey. */
export const MIN_CHROMA = 0.07;

export interface RandomOptions {
  source: RandomSource;
  favourites: readonly string[];
  /** Never drawn again if there is anything else to draw. */
  current: string | null;
  /** Returns 0 up to, not including, 1. */
  rng?: () => number;
}

/** Draws a colour: any colour, or one of the presets and saved colours, each as likely as the next. */
export function randomColor({ source, favourites, current, rng = Math.random }: RandomOptions): string {
  if (source === "any") return anyColor(rng);
  const pool = [...new Set([...PRESETS.map((p) => p.color), ...favourites])];
  const others = pool.filter((color) => color !== current);
  const from = others.length > 0 ? others : pool;
  return from[Math.floor(rng() * from.length)];
}

/** Any hue, keeping clear of black and white. The screen shows few strong dark teals, so a greyish draw is lightened. */
function anyColor(rng: () => number): string {
  const h = rng() * 360;
  const c = 0.1 + rng() * 0.12;
  let l = 0.42 + rng() * 0.36;
  let color = fromOklch({ l, c, h });
  while (toOklch(color).c < MIN_CHROMA && l < 0.78) {
    l += 0.03;
    color = fromOklch({ l, c, h });
  }
  return color;
}
