import assert from "node:assert/strict";
import { test } from "node:test";
import { contrast } from "../src/core/colour.ts";
import { LOOKS, type Elements } from "../src/core/looks.ts";
import { VARIATIONS } from "../src/core/oklch.ts";
import { PRESETS } from "../src/core/presets.ts";
import { READABLE, readableOn, shadesFor, surface } from "../src/core/shades.ts";

const DARK = { surface: "#282828", note: "#1c1c1c" };
const LIGHT = { surface: "#f6f6f6", note: "#ffffff" };
const EVERYTHING: Elements = {
  edge: "glow", titleBar: "solid", ribbon: "solid", leftSidebar: "solid", rightSidebar: "tint", statusBar: "tint",
  vaultName: "solid", activeTab: true, dividers: true, links: true,
};

test("all text is readable on every surface, for every preset, look, variation, theme and focus", () => {
  const colors = [...PRESETS.map((p) => p.color), "#000000", "#ffffff", "#777777"];
  for (const color of colors) for (const elements of [...Object.values(LOOKS), EVERYTHING]) for (const variation of VARIATIONS)
    for (const theme of [DARK, LIGHT]) for (const dim of [false, true]) {
      const shades = shadesFor(color, elements, variation, theme, dim);
      for (const [name, s] of Object.entries(shades.surfaces)) for (const bg of [s.bg, s.hover]) for (const text of [s.ink, s.muted])
        assert.ok(contrast(text, bg) >= READABLE, `${color} ${name} ${variation} ${text} on ${bg}`);
      for (const bg of [theme.note, theme.surface]) assert.ok(contrast(shades.accent, bg) >= READABLE, `${color} link on ${bg}`);
      assert.ok(contrast(shades.accentInk, shades.accent) >= READABLE);
    }
});

test("Frame uses the chosen colour itself on every part", () => {
  const { surfaces } = shadesFor("#7448e0", LOOKS.frame, "value", DARK, false);
  assert.deepEqual(Object.keys(surfaces).sort(), ["ribbon", "status-bar", "title-bar"]);
  for (const s of Object.values(surfaces)) assert.equal(s.bg, "#7448e0");
});

test("Full plumage sets the ribbon and sidebars apart from the title bar", () => {
  const { surfaces } = shadesFor("#7448e0", LOOKS.full, "value", DARK, false);
  const shades = new Set([surfaces["title-bar"]?.bg, surfaces.ribbon?.bg, surfaces["left-sidebar"]?.bg]);
  assert.equal(shades.size, 3);
  const plain = shadesFor("#7448e0", LOOKS.full, "none", DARK, false).surfaces;
  assert.equal(plain.ribbon?.bg, "#7448e0");
});

test("an unfocused window fades towards the theme, but links do not change", () => {
  const on = shadesFor("#7448e0", LOOKS.full, "value", LIGHT, false);
  const off = shadesFor("#7448e0", LOOKS.full, "value", LIGHT, true);
  assert.ok(contrast(off.plain, LIGHT.surface) < contrast(on.plain, LIGHT.surface));
  assert.equal(off.accent, on.accent);
});

test("the active tab stands out from a coloured title bar", () => {
  const { surfaces } = shadesFor("#7448e0", EVERYTHING, "value", DARK, false);
  assert.notEqual(surfaces["active-tab"]?.bg, surfaces["title-bar"]?.bg);
});

test("links read on the line being edited when the theme shades it", () => {
  const theme = { surface: "#282828", note: "#282828", line: "#504945" };
  const { accent } = shadesFor("#2c3f8c", LOOKS.full, "value", theme, false);
  for (const bg of [theme.note, theme.surface, theme.line]) assert.ok(contrast(accent, bg) >= READABLE, `link on ${bg}`);
});

test("a colour that already reads well is not changed", () => {
  assert.equal(readableOn("#2560d6", ["#ffffff"]), "#2560d6");
});

test("secondary text is softer than main text where there is room", () => {
  const s = surface("#2c3f8c");
  assert.ok(contrast(s.muted, s.bg) < contrast(s.ink, s.bg));
});
