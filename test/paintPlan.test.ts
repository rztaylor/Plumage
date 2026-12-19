import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CHOICES, NOTHING, type ElementName, type Elements, type Look } from "../src/core/looks.ts";
import { PAINT_CLASSES, PAINT_PROPS, paintPlan } from "../src/core/paintPlan.ts";
import { readSettings, type Settings } from "../src/core/settings.ts";
import { shadesFor } from "../src/core/shades.ts";

const DARK = { surface: "#282828", note: "#1c1c1c" };
const theme = () => DARK;
const COLOR = "#7448e0";
const settings = (changes: Partial<Settings> = {}): Settings => ({ ...readSettings(null), color: COLOR, ...changes });
const custom = (elements: Partial<Elements>) => settings({ look: "custom", custom: { ...NOTHING, ...elements } });
const classesOf = (s: Settings) => paintPlan(s, theme, true)?.classes;

test("nothing is painted while Plumage is off or the vault has no colour, and the theme is not measured", () => {
  const never = () => assert.fail("the theme was measured");
  assert.equal(paintPlan(settings({ on: false }), never, true), null);
  assert.equal(paintPlan(settings({ color: null }), never, true), null);
});

test("each built-in look switches on its own parts", () => {
  const expected: Record<Exclude<Look, "custom">, string[]> = {
    halo: ["plumage", "plumage-edge", "plumage-edge-glow", "plumage-vault-badge"],
    ribbon: ["plumage", "plumage-ribbon", "plumage-vault-badge"],
    frame: ["plumage", "plumage-title-bar", "plumage-ribbon", "plumage-status-bar", "plumage-vault-badge"],
    full: [
      "plumage", "plumage-title-bar", "plumage-ribbon", "plumage-left-sidebar", "plumage-right-sidebar", "plumage-status-bar",
      "plumage-edge", "plumage-links",
    ],
  };
  for (const [look, classes] of Object.entries(expected)) assert.deepEqual(classesOf(settings({ look: look as Look })), classes, look);
});

test("each choice in a custom look switches on its part, and only that", () => {
  assert.deepEqual(classesOf(custom({})), ["plumage"]);
  assert.deepEqual(classesOf(custom({ edge: "line" })), ["plumage", "plumage-edge"]);
  assert.deepEqual(classesOf(custom({ edge: "glow" })), ["plumage", "plumage-edge", "plumage-edge-glow"]);
  assert.deepEqual(classesOf(custom({ titleBar: "tint" })), ["plumage", "plumage-title-bar"]);
  assert.deepEqual(classesOf(custom({ leftSidebar: "solid" })), ["plumage", "plumage-left-sidebar"]);
  assert.deepEqual(classesOf(custom({ rightSidebar: "tint" })), ["plumage", "plumage-right-sidebar"]);
  assert.deepEqual(classesOf(custom({ vaultName: "badge" })), ["plumage", "plumage-vault-badge"]);
  assert.deepEqual(classesOf(custom({ vaultName: "solid" })), ["plumage", "plumage-vault-name"]);
  assert.deepEqual(classesOf(custom({ activeTab: true })), ["plumage", "plumage-active-tab"]);
  assert.deepEqual(classesOf(custom({ dividers: true })), ["plumage", "plumage-dividers"]);
  assert.deepEqual(classesOf(custom({ links: true })), ["plumage", "plumage-links"]);
});

test("a coloured part carries its four values, and a part that is off carries none", () => {
  const plan = paintPlan(settings({ look: "frame" }), theme, true);
  const shades = shadesFor(COLOR, { ...NOTHING, titleBar: "solid", ribbon: "solid", statusBar: "solid", vaultName: "badge" }, "value", DARK, false);
  assert.deepEqual(plan?.props, {
    "--plumage-plain": COLOR,
    "--plumage-accent": shades.accent,
    "--plumage-accent-ink": shades.accentInk,
    "--plumage-title-bar-bg": COLOR,
    "--plumage-title-bar-ink": "#ffffff",
    "--plumage-title-bar-muted": shades.surfaces["title-bar"]?.muted,
    "--plumage-title-bar-hover": shades.surfaces["title-bar"]?.hover,
    "--plumage-ribbon-bg": COLOR,
    "--plumage-ribbon-ink": "#ffffff",
    "--plumage-ribbon-muted": shades.surfaces.ribbon?.muted,
    "--plumage-ribbon-hover": shades.surfaces.ribbon?.hover,
    "--plumage-status-bar-bg": COLOR,
    "--plumage-status-bar-ink": "#ffffff",
    "--plumage-status-bar-muted": shades.surfaces["status-bar"]?.muted,
    "--plumage-status-bar-hover": shades.surfaces["status-bar"]?.hover,
  });
});

test("a window not in use fades, unless fading is switched off", () => {
  const plain = (s: Settings, focused: boolean) => paintPlan(s, theme, focused)?.props["--plumage-plain"];
  assert.equal(plain(settings(), true), COLOR);
  assert.notEqual(plain(settings(), false), COLOR);
  assert.equal(plain(settings({ dimUnfocused: false }), false), COLOR);
});

/** Every plan a custom look can make with one part switched on, plus one with everything on. */
function everyPlan() {
  const plans = [custom({})];
  for (const name of Object.keys(CHOICES) as ElementName[]) for (const choice of CHOICES[name]) plans.push(custom({ [name]: choice }));
  plans.push(custom({
    edge: "glow", titleBar: "solid", ribbon: "solid", leftSidebar: "solid", rightSidebar: "solid", statusBar: "solid",
    vaultName: "solid", activeTab: true, dividers: true, links: true,
  }));
  return plans.map((s) => paintPlan(s, theme, true));
}

test("the lists of classes and properties are exactly what a plan can hold", () => {
  const plans = everyPlan();
  assert.deepEqual([...new Set(plans.flatMap((plan) => plan?.classes ?? []))].sort(), [...PAINT_CLASSES].sort());
  assert.deepEqual([...new Set(plans.flatMap((plan) => Object.keys(plan?.props ?? {})))].sort(), [...PAINT_PROPS].sort());
});

test("the stylesheet has a rule for every class and uses every property", () => {
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  for (const name of PAINT_CLASSES) assert.match(css, new RegExp(`\\.${name}(?![\\w-])`), `no rule for .${name}`);
  for (const name of PAINT_PROPS) assert.match(css, new RegExp(`var\\(${name}(?![\\w-])`), `${name} is never used`);
});

test("the title bar colours the whole title row of the Obsidian frame style, and only that style's", () => {
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selectors, body]) => ({
    selectors: selectors.split(",").map((s) => s.trim()),
    body,
  }));
  const row = ":root.plumage.plumage.plumage.plumage.plumage.plumage.plumage-title-bar > body.is-frameless:not(.is-hidden-frameless) .titlebar";
  const has = (declaration: RegExp) => rules.some((r) => r.selectors.includes(row) && declaration.test(r.body));
  assert.ok(has(/--plumage-bg:\s*var\(--plumage-title-bar-bg\)/), "the title row does not take the title bar's shades");
  assert.ok(has(/background:\s*var\(--plumage-bg\)\s*!important/), "the title row's background is not painted");
  assert.ok(has(/--titlebar-text-color:\s*var\(--plumage-ink\)/), "the window title does not use the ink colour");
  assert.ok(has(/--titlebar-text-color-focused:\s*var\(--plumage-ink\)/), "the focused window title does not use the ink colour");
  // With the Hidden frame style, .titlebar is a transparent layer over the tab row: painting it would cover the tabs.
  for (const r of rules) {
    for (const s of r.selectors) {
      if (/\.titlebar(?![\w-])/.test(s)) assert.match(s, /body\.is-frameless:not\(\.is-hidden-frameless\) \.titlebar$/, `${s} reaches the Hidden frame style`);
    }
  }
});
