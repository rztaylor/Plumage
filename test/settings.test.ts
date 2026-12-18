import assert from "node:assert/strict";
import { test } from "node:test";
import { LOOKS } from "../src/core/looks.ts";
import { elementsOf, readSettings, withElement, withFavourite, withoutFavourite } from "../src/core/settings.ts";

const DEFAULTS = {
  color: null, favourites: [], randomFrom: "presets", look: "frame", custom: LOOKS.frame, variation: "value", dimUnfocused: true,
};

test("missing or unusable data gives the defaults", () => {
  for (const data of [null, undefined, {}, [], "x", 3]) assert.deepEqual(readSettings(data), DEFAULTS);
});

test("good settings are kept", () => {
  const saved = {
    color: "#0f9d8a", favourites: ["#112233"], randomFrom: "any", look: "custom",
    custom: { ...LOOKS.full, activeTab: true }, variation: "hue", dimUnfocused: false,
  };
  assert.deepEqual(readSettings(saved), saved);
});

test("one damaged field does not cost the others", () => {
  assert.deepEqual(readSettings({ color: "teal", favourites: ["#112233"], randomFrom: "any" }), {
    ...DEFAULTS, favourites: ["#112233"], randomFrom: "any",
  });
  assert.deepEqual(readSettings({ color: "#0F9D8A", favourites: "no", randomFrom: 4 }), { ...DEFAULTS, color: "#0f9d8a" });
});

test("damaged and repeated favourites are dropped", () => {
  assert.deepEqual(readSettings({ favourites: ["#ABC", "#aabbcc", null, "nope", 7, "#112233"] }).favourites, ["#aabbcc", "#112233"]);
});

test("a damaged element choice falls back without costing the rest of the mix", () => {
  const { look, custom } = readSettings({ look: "custom", custom: { ...LOOKS.halo, ribbon: "purple", links: "yes" } });
  assert.equal(look, "custom");
  assert.deepEqual(custom, { ...LOOKS.halo, ribbon: LOOKS.frame.ribbon, links: LOOKS.frame.links });
  assert.equal(readSettings({ look: "toString" }).look, "frame");
});

test("changing one element makes a custom look that starts from the look before it", () => {
  const halo = { ...readSettings(null), look: "halo" as const };
  const changed = withElement(halo, "statusBar", "tint");
  assert.equal(changed.look, "custom");
  assert.deepEqual(elementsOf(changed), { ...LOOKS.halo, statusBar: "tint" });
  assert.deepEqual(elementsOf(halo), LOOKS.halo);
});

test("a favourite is saved once and can be removed", () => {
  const one = withFavourite(readSettings(null), "#112233");
  assert.deepEqual(withFavourite(one, "#112233").favourites, ["#112233"]);
  assert.deepEqual(withoutFavourite(withFavourite(one, "#445566"), "#112233").favourites, ["#445566"]);
});
