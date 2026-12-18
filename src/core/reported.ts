/** Reads a colour as the browser reports a computed one, which is not always `rgb(…)`. */

import { fromLinear, mix, toHex } from "./colour.ts";
import { fromOklch } from "./oklch.ts";

/**
 * A computed colour as hex, or null if it is empty or in a form not read here. Reads `rgb()` and `rgba()`,
 * `color(srgb …)` and `color(srgb-linear …)` (what a colour mix becomes), `oklch()` and `oklab()`.
 * A see-through colour is laid over `over`; without it, or when fully see-through, it is not read.
 */
export function readReported(value: string, over?: string): string | null {
  const m = /^(rgba?|oklch|oklab|color)\((.*)\)$/i.exec(value.trim());
  if (!m) return null;
  const [body, slashed, ...extra] = m[2].split("/");
  if (extra.length > 0) return null;
  const words = body.trim().split(/[\s,]+/);
  const form = m[1].toLowerCase() === "color" ? (words.shift() ?? "").toLowerCase() : m[1].toLowerCase();
  // The old comma form carries its alpha as a fourth number.
  const alphaWord = slashed?.trim() ?? (words.length === 4 ? words.pop() : undefined);
  if (words.length !== 3) return null;
  const [a, b, c] = words.map(number);
  const alpha = alphaWord === undefined ? 1 : number(alphaWord);
  if (![a, b, c, alpha].every(Number.isFinite)) return null;

  let hex: string;
  if (form === "rgb" || form === "rgba") hex = toHex([a, b, c]);
  else if (form === "srgb") hex = toHex([a, b, c].map((v) => v * 255));
  else if (form === "srgb-linear") hex = fromLinear([a, b, c]);
  else if (form === "oklch") hex = fromOklch({ l: a, c: b, h: c });
  else if (form === "oklab") hex = fromOklch({ l: a, c: Math.hypot(b, c), h: ((Math.atan2(c, b) * 180) / Math.PI + 360) % 360 });
  else return null;

  if (alpha >= 1) return hex;
  return over && alpha > 0 ? mix(hex, over, alpha) : null;
}

/** A missing channel is reported as `none`, which counts as zero. Percentages are not reported, so are not read. */
function number(word: string): number {
  if (word.toLowerCase() === "none") return 0;
  return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(word) ? Number(word) : NaN;
}
