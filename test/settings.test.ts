import assert from "node:assert/strict";
import { test } from "node:test";
import { LOOKS } from "../src/core/looks.ts";
import { PRESETS } from "../src/core/presets.ts";
import { canSave, elementsOf, onOpen, readSettings, withElement, withFavourite, withoutFavourite } from "../src/core/settings.ts";

const DEFAULTS = {
  on: true, color: null, favourites: [], randomFrom: "any", look: "frame", custom: LOOKS.frame, variation: "value",
  dimUnfocused: true, newVault: "ask", windowTitle: "page-vault-version",
};

test("missing or unusable data gives the defaults", () => {
  for (const data of [null, undefined, {}, [], "x", 3]) assert.deepEqual(readSettings(data), DEFAULTS);
});

test("good settings are kept", () => {
  const saved = {
    on: false, color: "#0f9d8a", favourites: ["#112233"], randomFrom: "presets", look: "custom",
    custom: { ...LOOKS.full, activeTab: true }, variation: "hue", dimUnfocused: false, newVault: "random", windowTitle: "vault-page",
  };
  assert.deepEqual(readSettings(saved), saved);
});

test("one damaged field does not cost the others", () => {
  assert.deepEqual(readSettings({ color: "teal", favourites: ["#112233"], randomFrom: "presets" }), {
    ...DEFAULTS, favourites: ["#112233"], randomFrom: "presets",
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

test("a vault without a colour gets what was chosen for new vaults", () => {
  assert.equal(onOpen(null), "ask");
  assert.equal(onOpen({}), "ask");
  assert.equal(onOpen({ newVault: "random" }), "random");
  assert.equal(onOpen({ newVault: "nothing" }), "nothing");
  assert.equal(onOpen({ newVault: "maybe" }), "ask");
});

test("a vault with a colour, colours turned off or an unreadable file is left alone", () => {
  for (const newVault of ["random", "ask"]) {
    assert.equal(onOpen({ color: "#0f9d8a", newVault }), "nothing");
    assert.equal(onOpen({ color: "#0f9d8a", on: false, newVault }), "nothing");
    assert.equal(onOpen({ on: false, newVault }), "nothing");
  }
  assert.equal(onOpen(undefined), "nothing");
});

test("only a colour of the user's own that is not saved yet can be saved", () => {
  const settings = withFavourite(readSettings(null), "#112233");
  assert.equal(canSave({ ...settings, color: "#445566" }), true);
  assert.equal(canSave({ ...settings, color: "#112233" }), false);
  assert.equal(canSave({ ...settings, color: PRESETS[0].color }), false);
  assert.equal(canSave({ ...settings, color: null }), false);
});
