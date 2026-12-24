import assert from "node:assert/strict";
import { test } from "node:test";
import { isCancelled } from "../src/core/cancelled.ts";

test("a pick called off in this window is a cancel", () => {
  assert.equal(isCancelled(new DOMException("The user canceled the selection.", "AbortError")), true);
});

test("a pick called off in another window is a cancel too", () => {
  // Each window has its own DOMException, so one made by the Settings window or a popout
  // is not an instance of this one's. A plain object stands in for it.
  const fromAnotherWindow = { name: "AbortError", message: "The user canceled the selection." };
  assert.equal(fromAnotherWindow instanceof DOMException, false);
  assert.equal(isCancelled(fromAnotherWindow), true);
});

test("a pick that failed is not a cancel", () => {
  assert.equal(isCancelled(new DOMException("Not allowed.", "NotAllowedError")), false);
  assert.equal(isCancelled(new Error("AbortError")), false);
  assert.equal(isCancelled({ name: "NotAllowedError" }), false);
  assert.equal(isCancelled({ message: "AbortError" }), false);
});

test("something thrown that is not an error is not a cancel", () => {
  assert.equal(isCancelled("AbortError"), false);
  assert.equal(isCancelled(undefined), false);
  assert.equal(isCancelled(null), false);
  assert.equal(isCancelled(0), false);
});
