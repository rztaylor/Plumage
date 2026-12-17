import assert from "node:assert/strict";
import { test } from "node:test";
import { LOOKS, readElements, showing } from "../src/core/looks.ts";
import { presetName } from "../src/core/presets.ts";

const ALL = { ribbon: true, leftSidebar: true, rightSidebar: true };
const NONE = { ribbon: false, leftSidebar: false, rightSidebar: false };
const OFF = {
  ...LOOKS.halo, edge: "off", vaultName: "off",
} as const;

test("every look shows when the whole window is on screen", () => {
  for (const look of Object.values(LOOKS)) assert.equal(showing(look, ALL), "ok");
});

test("Ribbon with the ribbon hidden still has its badge until the left sidebar closes", () => {
  assert.equal(showing(LOOKS.ribbon, { ...ALL, ribbon: false }), "no-ribbon");
  assert.equal(showing(LOOKS.ribbon, NONE), "nothing");
});

test("looks that do not rely on hidden parts are unaffected", () => {
  assert.equal(showing(LOOKS.halo, NONE), "ok");
  assert.equal(showing(LOOKS.frame, NONE), "no-ribbon");
});

test("a mix with everything off, or only closed sidebars, shows nothing", () => {
  assert.equal(showing(OFF, ALL), "nothing");
  assert.equal(showing({ ...OFF, rightSidebar: "tint" }, { ...ALL, rightSidebar: false }), "nothing");
  assert.equal(showing({ ...OFF, rightSidebar: "tint" }, ALL), "ok");
});

test("missing element choices start from Frame", () => {
  assert.deepEqual(readElements(null), LOOKS.frame);
});

test("presets can be named from their colour", () => {
  assert.equal(presetName("#0f9d8a"), "Peacock");
  assert.equal(presetName("#123456"), null);
});
