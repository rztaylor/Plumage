import assert from "node:assert/strict";
import { test } from "node:test";
import { readReported } from "../src/core/reported.ts";

test("reads rgb() as the browser reports it", () => {
  assert.equal(readReported("rgb(246, 246, 246)"), "#f6f6f6");
  assert.equal(readReported(" rgb(28, 28, 28) "), "#1c1c1c");
  assert.equal(readReported("rgb(15 157 138)"), "#0f9d8a");
});

test("lays a see-through colour over the one underneath", () => {
  assert.equal(readReported("rgba(255, 255, 255, 0.5)", "#000000"), "#808080");
  assert.equal(readReported("rgb(255 0 0 / 0.5)", "#0000ff"), "#800080");
  assert.equal(readReported("color(srgb 1 0 0 / 0.5)", "#0000ff"), "#800080");
  assert.equal(readReported("rgba(10, 20, 30, 1)"), "#0a141e");
});

test("does not read a see-through colour with nothing underneath, or a fully see-through one", () => {
  assert.equal(readReported("rgba(255, 255, 255, 0.5)"), null);
  assert.equal(readReported("rgba(0, 0, 0, 0)", "#ffffff"), null);
  assert.equal(readReported("color(srgb 1 1 1 / 0)", "#ffffff"), null);
});

test("reads a colour mix, which the browser reports as color(srgb …)", () => {
  // color-mix(in srgb, #ff0000, #0000ff)
  assert.equal(readReported("color(srgb 0.5 0 0.5)"), "#800080");
  assert.equal(readReported("color(srgb 0.964706 0.964706 0.964706)"), "#f6f6f6");
  assert.equal(readReported("color(srgb 1e-05 1 none)"), "#00ff00");
  assert.equal(readReported("color(srgb 1.2 -0.1 0.5)"), "#ff0080");
});

test("reads a mix made in linear light", () => {
  assert.equal(readReported("color(srgb-linear 1 1 1)"), "#ffffff");
  assert.equal(readReported("color(srgb-linear 0.215861 0.215861 0.215861)"), "#808080");
});

test("reads oklch() and oklab()", () => {
  assert.equal(readReported("oklch(1 0 0)"), "#ffffff");
  assert.equal(readReported("oklch(0 0 0)"), "#000000");
  assert.equal(readReported("oklch(0.627955 0.257683 29.2339)"), "#ff0000");
  assert.equal(readReported("oklab(0.627955 0.224863 0.125846)"), "#ff0000");
  assert.equal(readReported("oklab(0.452014 -0.032457 -0.311528)"), "#0000ff");
  assert.equal(readReported("oklch(0.627955 0.257683 29.2339 / 0.5)", "#0000ff"), "#800080");
});

test("returns null for an empty or unknown value", () => {
  for (const bad of ["", "   ", "red", "#ff0000", "rgb(1, 2)", "rgb(a, b, c)", "color(display-p3 1 0 0)", "lab(50 20 30)", "oklch(50% 0.1 20)", "rgb(1 2 3 / 0.5 / 0.5)", "color(srgb 1 1)"]) {
    assert.equal(readReported(bad, "#ffffff"), null, bad);
  }
});
