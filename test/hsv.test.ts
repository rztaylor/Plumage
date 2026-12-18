import assert from "node:assert/strict";
import { test } from "node:test";
import { toHex } from "../src/core/colour.ts";
import { pickHex, pickHsv, readNumber } from "../src/core/hsv.ts";

test("matches known HSV values", () => {
  const known: [string, number, number, number][] = [
    ["#ff0000", 0, 100, 100], ["#00ff00", 120, 100, 100], ["#0000ff", 240, 100, 100], ["#ffff00", 60, 100, 100],
    ["#800000", 0, 100, 50], ["#336699", 210, 67, 60], ["#ff00ff", 300, 100, 100], ["#808080", 0, 0, 50],
    ["#ffffff", 0, 0, 100], ["#000000", 0, 0, 0],
  ];
  for (const [hex, h, s, v] of known) {
    const { hsv } = pickHex(hex);
    assert.deepEqual([Math.round(hsv.h), Math.round(hsv.s), Math.round(hsv.v)], [h, s, v], hex);
  }
});

test("going to HSV and back never shifts a colour", () => {
  for (let r = 0; r < 256; r += 15) for (let g = 0; g < 256; g += 15) for (let b = 0; b < 256; b += 15) {
    const hex = toHex([r, g, b]);
    assert.equal(pickHsv(pickHex(hex).hsv).hex, hex);
  }
});

test("hue survives greys, and hue and saturation survive black", () => {
  const { hsv } = pickHex("#336699");
  assert.equal(pickHex("#808080", hsv).hsv.h, hsv.h);
  assert.equal(pickHex("#808080", hsv).hsv.s, 0);
  const black = pickHex("#000000", hsv).hsv;
  assert.deepEqual(black, { ...hsv, v: 0 });
  assert.equal(pickHsv({ ...black, v: hsv.v }).hex, "#336699");
});

test("the hue runs round to red at 360", () => {
  assert.equal(pickHsv({ h: 360, s: 100, v: 100 }).hex, "#ff0000");
});

test("only whole numbers in range are read", () => {
  assert.equal(readNumber(" 255 ", 255), 255);
  assert.equal(readNumber("0", 100), 0);
  for (const text of ["", "256", "-1", "1.5", "1e2", "ten", "0x10"]) assert.equal(readNumber(text, 255), null, text);
});
