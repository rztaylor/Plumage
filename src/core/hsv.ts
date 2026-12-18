/** HSV: the hue, saturation and value used by the colour selector. */

import { channels, toHex } from "./colour.ts";

export interface Hsv {
  /** Degrees, 0 up to 360. */
  h: number;
  /** 0 to 100. */
  s: number;
  /** 0 to 100. */
  v: number;
}

/** A colour with its exact HSV, kept together because hex alone loses the hue of a grey and rounds the rest. */
export interface Picked {
  hex: string;
  hsv: Hsv;
}

/**
 * Picks a colour by hex. Greys have no hue and black has no saturation either, so those stay as they were in `last`,
 * and the sliders do not jump.
 */
export function pickHex(hex: string, last: Hsv = { h: 0, s: 0, v: 0 }): Picked {
  const [r, g, b] = channels(hex);
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  let { h } = last;
  if (range > 0) {
    const sixth = max === r ? (g - b) / range : max === g ? 2 + (b - r) / range : 4 + (r - g) / range;
    h = (sixth * 60 + 360) % 360;
  }
  return { hex, hsv: { h, s: max === 0 ? last.s : (range / max) * 100, v: (max / 255) * 100 } };
}

export function pickHsv(hsv: Hsv): Picked {
  const value = (hsv.v / 100) * 255;
  const channel = (offset: number) => {
    const k = (offset + hsv.h / 60) % 6;
    return value * (1 - (hsv.s / 100) * Math.max(0, Math.min(k, 4 - k, 1)));
  };
  return { hex: toHex([channel(5), channel(3), channel(1)]), hsv };
}

/** A whole number from 0 to `max`, or null. */
export function readNumber(text: string, max: number): number | null {
  const trimmed = text.trim();
  return /^\d{1,3}$/.test(trimmed) && Number(trimmed) <= max ? Number(trimmed) : null;
}
