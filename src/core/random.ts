import { fromOklch, toOklch } from "./oklch.ts";
import { PRESETS } from "./presets.ts";

/** "presets" is the presets together with the saved colours. */
export const RANDOM_SOURCES = ["any", "presets"] as const;
export type RandomSource = (typeof RANDOM_SOURCES)[number];

/** Below this a colour reads as grey. */
export const MIN_CHROMA = 0.07;

/** Two colours nearer than this are too alike to tell two windows apart. About 15 colours fit this far from each other. */
export const MIN_APART = 0.12;
/** Draws of any colour before settling for the best so far. Only reached when nearly every colour is taken. */
const TRIES = 60;

/**
 * How different two colours look: the distance between them in Oklab, 0 for the same colour, about 0.02 for the
 * smallest difference people see, and 1 from black to white. Hue, lightness and strength all count, so a light blue
 * and a navy are different colours.
 */
export function apart(a: string, b: string): number {
  const x = toOklch(a);
  const y = toOklch(b);
  const turn = ((x.h - y.h) * Math.PI) / 180;
  // The straight line between two points given by lightness, and chroma at a hue angle.
  return Math.sqrt((x.l - y.l) ** 2 + x.c ** 2 + y.c ** 2 - 2 * x.c * y.c * Math.cos(turn));
}

/** Whether two colours are too alike to tell two vaults apart. */
export function isClose(a: string, b: string): boolean {
  return apart(a, b) < MIN_APART;
}

export interface RandomOptions {
  source: RandomSource;
  favourites: readonly string[];
  /** Never drawn again if there is anything else to draw. */
  current: string | null;
  /** Colours other vaults use. The draw keeps clear of them while it can. */
  taken?: readonly string[];
  /** Returns 0 up to, not including, 1. */
  rng?: () => number;
}

/**
 * Draws a colour: any colour, or one of the presets and saved colours, each as likely as the next. A colour close to
 * one in `taken` is not drawn; if they all are, the draw is from those furthest from the taken ones.
 */
export function randomColor({ source, favourites, current, taken = [], rng = Math.random }: RandomOptions): string {
  const clear = (color: string) => Math.min(1, ...taken.map((other) => apart(color, other)));
  if (source === "any") {
    let best = anyColor(rng);
    for (let i = 0; i < TRIES && clear(best) < MIN_APART; i++) {
      const next = anyColor(rng);
      if (clear(next) > clear(best)) best = next;
    }
    return best;
  }
  const pool = [...new Set([...PRESETS.map((p) => p.color), ...favourites])];
  const others = pool.filter((color) => color !== current);
  const from = others.length > 0 ? others : pool;
  const furthest = Math.min(MIN_APART, Math.max(...from.map(clear)));
  const free = from.filter((color) => clear(color) >= furthest);
  return free[Math.floor(rng() * free.length)];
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
