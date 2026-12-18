import assert from "node:assert/strict";
import { test } from "node:test";
import { readSettings } from "../src/core/settings.ts";
import { retitle, splitTitle, TITLE_ORDERS } from "../src/core/title.ts";

const TITLE = "Q4 roadmap - Work - Obsidian 1.15.1";

test("Obsidian's title splits into the page, and the version at the end", () => {
  assert.deepEqual(splitTitle(TITLE, "Work"), { page: "Q4 roadmap", version: "Obsidian 1.15.1" });
  assert.deepEqual(splitTitle("Work - Obsidian 1.15.1", "Work"), { page: "", version: "Obsidian 1.15.1" });
});

test("a page or vault with a dash in its name is still split in the right place", () => {
  assert.deepEqual(splitTitle("Work - plan - Work - Obsidian 1.15.1", "Work"), { page: "Work - plan", version: "Obsidian 1.15.1" });
  assert.deepEqual(splitTitle("Notes - My - Vault - Obsidian 1.15.1", "My - Vault"), { page: "Notes", version: "Obsidian 1.15.1" });
  assert.deepEqual(splitTitle("Obsidian tips - Work - Obsidian 1.15.1", "Work"), { page: "Obsidian tips", version: "Obsidian 1.15.1" });
});

test("a title that is not Obsidian's own is not split", () => {
  for (const title of ["", "Work", "Q4 roadmap", "Q4 roadmap - Home - Obsidian 1.15.1", "Work - Q4 roadmap - Obsidian 1.15.1", "Work - Q4 roadmap", "Q4 roadmap - Work", "🏠 Work | Q4 roadmap"]) {
    assert.equal(splitTitle(title, "Work"), null, title);
  }
});

test("each order arranges the page, vault and version", () => {
  assert.equal(retitle(TITLE, "Work", "page-vault-version"), TITLE);
  assert.equal(retitle(TITLE, "Work", "vault-page-version"), "Work - Q4 roadmap - Obsidian 1.15.1");
  assert.equal(retitle(TITLE, "Work", "vault-page"), "Work - Q4 roadmap");
  assert.equal(retitle(TITLE, "Work", "page-vault"), "Q4 roadmap - Work");
});

test("with no page open the title is the vault, with the version if the order has it", () => {
  const title = "Work - Obsidian 1.15.1";
  assert.equal(retitle(title, "Work", "page-vault-version"), title);
  assert.equal(retitle(title, "Work", "vault-page-version"), title);
  assert.equal(retitle(title, "Work", "vault-page"), "Work");
  assert.equal(retitle(title, "Work", "page-vault"), "Work");
});

test("a title that is not Obsidian's own is left exactly as it is, in every order", () => {
  for (const order of TITLE_ORDERS) assert.equal(retitle("🏠 Work | Q4 roadmap", "Work", order), "🏠 Work | Q4 roadmap");
});

test("the title order is Obsidian's own unless a known one was saved", () => {
  assert.equal(readSettings(null).windowTitle, "page-vault-version");
  assert.equal(readSettings({ windowTitle: "vault-page" }).windowTitle, "vault-page");
  assert.equal(readSettings({ windowTitle: "version-first" }).windowTitle, "page-vault-version");
  assert.equal(readSettings({ windowTitle: 3 }).windowTitle, "page-vault-version");
});
