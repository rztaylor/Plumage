import assert from "node:assert/strict";
import { test } from "node:test";
import { contrast, inkFor, luminance, mix, parseHex, toHex } from "../src/core/colour.ts";

test("reads three and six digit hex, with or without #", () => {
  assert.equal(parseHex(" #0F9D8A "), "#0f9d8a");
  assert.equal(parseHex("abc"), "#aabbcc");
});

test("refuses anything that is not a hex colour", () => {
  for (const bad of ["", "#12", "#12345", "#1234567", "teal", "#ggg"]) assert.equal(parseHex(bad), null);
});

test("luminance and contrast match WCAG's end points", () => {
  assert.equal(luminance("#000000"), 0);
  assert.ok(Math.abs(luminance("#ffffff") - 1) < 1e-9);
  assert.ok(Math.abs(contrast("#000000", "#ffffff") - 21) < 1e-9);
});

test("text reaches 4.5:1 on any colour", () => {
  for (let r = 0; r < 256; r += 15) for (let g = 0; g < 256; g += 15) for (let b = 0; b < 256; b += 15) {
    const c = toHex([r, g, b]);
    assert.ok(contrast(c, inkFor(c)) >= 4.5, c);
  }
});

test("mixing takes the given share of the first colour", () => {
  assert.equal(mix("#ffffff", "#000000", 1), "#ffffff");
  assert.equal(mix("#ffffff", "#000000", 0), "#000000");
  assert.equal(mix("#ff0000", "#0000ff", 0.5), "#800080");
});
