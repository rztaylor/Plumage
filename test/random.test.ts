import assert from "node:assert/strict";
import { test } from "node:test";
import { parseHex } from "../src/core/colour.ts";
import { toOklch } from "../src/core/oklch.ts";
import { PRESETS } from "../src/core/presets.ts";
import { MIN_CHROMA, randomColor } from "../src/core/random.ts";
import { readSettings } from "../src/core/settings.ts";

/** Repeatable draws, so a failure can be reproduced. */
function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

test("there are 24 presets with distinct names and valid, distinct colours", () => {
  assert.equal(PRESETS.length, 24);
  assert.equal(new Set(PRESETS.map((p) => p.name)).size, 24);
  assert.equal(new Set(PRESETS.map((p) => p.color)).size, 24);
  for (const { color } of PRESETS) assert.equal(parseHex(color), color);
});

test("drawing from presets reaches all of them except the current one", () => {
  const rng = seeded(1);
  const current = PRESETS[0].color;
  const drawn = new Set(Array.from({ length: 2000 }, () => randomColor({ source: "presets", favourites: [], current, rng })));
  assert.deepEqual([...drawn].sort(), PRESETS.slice(1).map((p) => p.color).sort());
});

test("presets and saved colours are drawn together, each colour once", () => {
  const rng = seeded(3);
  const favourites = ["#112233", PRESETS[1].color];
  const drawn = Array.from({ length: 5000 }, () => randomColor({ source: "presets", favourites, current: null, rng }));
  assert.deepEqual([...new Set(drawn)].sort(), [...PRESETS.map((p) => p.color), "#112233"].sort());
  const count = (color: string) => drawn.filter((c) => c === color).length;
  // A saved preset is no likelier than any other colour: about 200 each of 25.
  assert.ok(count(PRESETS[1].color) < 280, `${count(PRESETS[1].color)}`);
  assert.equal(randomColor({ source: "presets", favourites, current: "#112233", rng }) === "#112233", false);
});

test("an older saved choice of saved colours only is no longer a source", () => {
  assert.equal(readSettings({ randomFrom: "favourites" }).randomFrom, "any");
});

test("any colour is never nearly black, white or grey, and covers every hue", () => {
  const rng = seeded(7);
  const hues = new Set<number>();
  for (let i = 0; i < 20000; i++) {
    const color = randomColor({ source: "any", favourites: [], current: null, rng });
    const { l, c, h } = toOklch(color);
    assert.ok(l > 0.4 && l < 0.83 && c >= MIN_CHROMA, `${color} l=${l} c=${c}`);
    hues.add(Math.floor(h / 30));
  }
  assert.equal(hues.size, 12);
});
