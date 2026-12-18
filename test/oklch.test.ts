import assert from "node:assert/strict";
import { test } from "node:test";
import { contrast, inkFor, toHex } from "../src/core/colour.ts";
import { fromOklch, shift, toOklch, vary } from "../src/core/oklch.ts";
import { PRESETS } from "../src/core/presets.ts";

test("matches known OKLCH values", () => {
  const red = toOklch("#ff0000");
  assert.ok(Math.abs(red.l - 0.628) < 0.001 && Math.abs(red.c - 0.2577) < 0.001 && Math.abs(red.h - 29.23) < 0.1);
  assert.ok(Math.abs(toOklch("#ffffff").l - 1) < 0.001);
});

test("a colour survives the round trip", () => {
  for (let r = 0; r < 256; r += 51) for (let g = 0; g < 256; g += 51) for (let b = 0; b < 256; b += 51) {
    const hex = toHex([r, g, b]);
    assert.equal(fromOklch(toOklch(hex)), hex);
  }
});

test("a colour too vivid for the screen keeps its lightness and hue", () => {
  const got = toOklch(fromOklch({ l: 0.6, c: 0.4, h: 200 }));
  assert.ok(Math.abs(got.l - 0.6) < 0.01 && Math.abs(got.h - 200) < 2 && got.c < 0.2);
});

test("variation changes one quality in the direction asked", () => {
  const base = toOklch("#7448e0");
  const lighter = toOklch(vary("#7448e0", "value", 1));
  assert.ok(lighter.l > base.l + 0.1 && Math.abs(lighter.h - base.h) < 2);
  assert.ok(toOklch(vary("#7448e0", "value", -1)).l < base.l - 0.1);
  const duller = toOklch(vary("#7448e0", "saturation", -1));
  assert.ok(duller.c < base.c * 0.6 && Math.abs(duller.l - base.l) < 0.01);
  const turned = toOklch(vary("#7448e0", "hue", 1));
  assert.ok(Math.abs(turned.h - base.h - 30) < 2 && Math.abs(turned.l - base.l) < 0.01);
});

test("no variation returns the colour itself", () => {
  assert.equal(vary("#7448e0", "none", 1), "#7448e0");
  assert.equal(vary("#7448e0", "hue", 0), "#7448e0");
});

test("text stays readable on every variation of every preset", () => {
  for (const { color } of PRESETS) for (const kind of ["value", "saturation", "hue"] as const) for (const amount of [-1, 1]) {
    const varied = vary(color, kind, amount);
    assert.ok(contrast(varied, inkFor(varied)) >= 4.5, `${color} ${kind} ${amount}`);
  }
});

test("a step lighter or darker keeps the hue, and a step back returns close to the start", () => {
  const start = toOklch("#336699");
  const lighter = toOklch(shift("#336699", "lighter"));
  assert.ok(Math.abs(lighter.l - start.l - 0.05) < 0.005 && Math.abs(lighter.h - start.h) < 2);
  assert.ok(Math.abs(toOklch(shift(shift("#336699", "lighter"), "darker")).l - start.l) < 0.005);
});

test("steps stop before black and white, for every preset and the extremes", () => {
  for (const color of [...PRESETS.map((preset) => preset.color), "#000000", "#ffffff"]) {
    for (const direction of ["lighter", "darker"] as const) {
      let at = color;
      for (let i = 0; i < 25; i++) at = shift(at, direction);
      assert.equal(shift(at, direction), at, `${color} ${direction} settles`);
      const { l } = toOklch(at);
      assert.ok(direction === "lighter" ? l > 0.94 : l < 0.21, `${color} ${direction} reaches the end`);
    }
  }
  assert.equal(shift("#000000", "darker"), "#000000");
  assert.equal(shift("#ffffff", "lighter"), "#ffffff");
});
