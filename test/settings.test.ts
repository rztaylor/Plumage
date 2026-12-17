import assert from "node:assert/strict";
import { test } from "node:test";
import { readSettings } from "../src/core/settings.ts";

const DEFAULTS = { color: null, favourites: [], randomFrom: "presets" };

test("missing or unusable data gives the defaults", () => {
  for (const data of [null, undefined, {}, [], "x", 3]) assert.deepEqual(readSettings(data), DEFAULTS);
});

test("good settings are kept", () => {
  const saved = { color: "#0f9d8a", favourites: ["#112233"], randomFrom: "any" };
  assert.deepEqual(readSettings(saved), saved);
});

test("one damaged field does not cost the others", () => {
  assert.deepEqual(readSettings({ color: "teal", favourites: ["#112233"], randomFrom: "any" }), {
    color: null, favourites: ["#112233"], randomFrom: "any",
  });
  assert.deepEqual(readSettings({ color: "#0F9D8A", favourites: "no", randomFrom: 4 }), { ...DEFAULTS, color: "#0f9d8a" });
});

test("damaged and repeated favourites are dropped", () => {
  assert.deepEqual(readSettings({ favourites: ["#ABC", "#aabbcc", null, "nope", 7, "#112233"] }).favourites, ["#aabbcc", "#112233"]);
});
