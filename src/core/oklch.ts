/** OKLCH: lightness, chroma and hue as people see them, so a change in one leaves the others looking the same. */

import { linear, toHex } from "./colour.ts";

export interface Oklch {
  /** Lightness, 0 (black) to 1 (white). */
  l: number;
  /** Chroma, 0 (grey) to about 0.32. */
  c: number;
  /** Hue in degrees, 0 to 360. */
  h: number;
}

export const VARIATIONS = ["none", "value", "saturation", "hue"] as const;
export type Variation = (typeof VARIATIONS)[number];

export function toOklch(hex: string): Oklch {
  const [r, g, b] = linear(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(x, y),
    h: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360,
  };
}

function toLinear({ l, c, h }: Oklch): number[] {
  const x = c * Math.cos((h * Math.PI) / 180);
  const y = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * x + 0.2158037573 * y) ** 3;
  const M = (l - 0.1055613458 * x - 0.0638541728 * y) ** 3;
  const S = (l - 0.0894841775 * x - 1.291485548 * y) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}

const onScreen = (rgb: number[]) => rgb.every((v) => v >= -0.0001 && v <= 1.0001);

/** The colour as hex. One too vivid for the screen loses chroma, keeping its lightness and hue. */
export function fromOklch(colour: Oklch): string {
  const want = { ...colour, l: Math.min(1, Math.max(0, colour.l)), c: Math.max(0, colour.c) };
  let rgb = toLinear(want);
  if (!onScreen(rgb)) {
    let lo = 0;
    let hi = want.c;
    for (let i = 0; i < 20; i++) {
      const c = (lo + hi) / 2;
      if (onScreen(toLinear({ ...want, c }))) lo = c;
      else hi = c;
    }
    rgb = toLinear({ ...want, c: lo });
  }
  return toHex(rgb.map((v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)));
}

/** A relative of `hex`. `amount` runs from -1 (darker, duller, hue back) to 1 (lighter, stronger, hue on). */
export function vary(hex: string, variation: Variation, amount: number): string {
  if (variation === "none" || amount === 0) return hex;
  const { l, c, h } = toOklch(hex);
  if (variation === "value") return fromOklch({ l: l + 0.15 * amount, c, h });
  if (variation === "saturation") return fromOklch({ l, c: c * (1 + 0.5 * amount), h });
  return fromOklch({ l, c, h: h + 30 * amount });
}

const STEP = 0.05;
/** Beyond these, a colour looks black or white rather than like itself. */
const DARKEST = 0.2;
const LIGHTEST = 0.95;

/** One step lighter or darker. Returns the colour unchanged once it is as light or dark as it goes. */
export function shift(hex: string, direction: "lighter" | "darker"): string {
  const colour = toOklch(hex);
  const lighter = direction === "lighter";
  if (lighter ? colour.l >= LIGHTEST - 0.005 : colour.l <= DARKEST + 0.005) return hex;
  // Black and white start outside the range, so their first step lands on its nearest end.
  return fromOklch({ ...colour, l: Math.min(LIGHTEST, Math.max(DARKEST, colour.l + (lighter ? STEP : -STEP))) });
}
