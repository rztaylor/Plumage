import assert from "node:assert/strict";
import { test } from "node:test";
import { PRESETS } from "../src/core/presets.ts";
import { apart, isClose, MIN_APART, randomColor } from "../src/core/random.ts";
import { entryFor, joinSaved, othersColours, readEntry, readSaved, STALE_DAYS, staleKeys, writeSaved } from "../src/core/shared.ts";

function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

const preset = (name: string) => PRESETS.find((p) => p.name === name)!.color;
const NOW = new Date("2026-12-18T12:00:00Z");
const daysAgo = (days: number) => new Date(NOW.getTime() - days * 86400000);

test("colours that look alike are close, and a different hue or lightness is not", () => {
  assert.ok(isClose("#1296d4", "#1c8fd0"));
  assert.ok(isClose(preset("Robin"), preset("Flamingo")));
  assert.ok(isClose(preset("Canary"), preset("Lovebird")));
  assert.ok(isClose("#808080", "#8a8a8a"));
  assert.ok(!isClose(preset("Kingfisher"), preset("Canary")));
  // The same hue, light and dark.
  assert.ok(!isClose(preset("Kingfisher"), preset("Bluebird")));
  assert.ok(!isClose(preset("Bluebird"), preset("Martin")));
  // Heron's hue is Jay's, but it is a grey.
  assert.ok(!isClose(preset("Heron"), preset("Jay")));
});

test("how far apart two colours are does not depend on their order, and is nothing for the same colour", () => {
  assert.equal(apart("#ff0000", "#ff0000"), 0);
  assert.equal(apart(preset("Jay"), preset("Canary")), apart(preset("Canary"), preset("Jay")));
  assert.ok(Math.abs(apart("#000000", "#ffffff") - 1) < 0.001);
  // Hue wraps round at red: Flamingo at 0 degrees and Spoonbill at 353 are neighbours.
  assert.ok(apart(preset("Flamingo"), preset("Spoonbill")) < apart(preset("Flamingo"), preset("Canary")));
});

test("any colour keeps clear of the colours other vaults use", () => {
  const rng = seeded(11);
  const taken = [preset("Kingfisher"), preset("Robin"), preset("Parakeet")];
  for (let i = 0; i < 5000; i++) {
    const color = randomColor({ source: "any", favourites: [], current: null, taken, rng });
    for (const other of taken) assert.ok(!isClose(color, other), `${color} is close to ${other}`);
  }
});

test("presets and saved colours close to another vault's colour are not drawn", () => {
  const rng = seeded(5);
  const taken = [preset("Kingfisher")];
  const favourites = ["#1c8fd0", "#cc8811"];
  const drawn = new Set(Array.from({ length: 4000 }, () => randomColor({ source: "presets", favourites, current: null, taken, rng })));
  const free = [...PRESETS.map((p) => p.color), ...favourites].filter((color) => !isClose(color, taken[0]));
  assert.deepEqual([...drawn].sort(), free.sort());
  assert.ok(!drawn.has(preset("Kingfisher")) && !drawn.has("#1c8fd0") && drawn.has("#cc8811") && drawn.has(preset("Bluebird")));
});

test("with every colour taken, random still draws: the colour furthest from the others", () => {
  const rng = seeded(9);
  // Every preset is in use, and so is a colour beside each.
  const taken = PRESETS.map((p) => p.color);
  const color = randomColor({ source: "any", favourites: [], current: null, taken: [...taken, ...grid()], rng });
  assert.match(color, /^#[0-9a-f]{6}$/);
  const favourites = ["#1c8fd0", "#3a7d2c", "#777777"];
  const drawn = new Set(Array.from({ length: 200 }, () => randomColor({ source: "presets", favourites, current: PRESETS[0].color, taken, rng })));
  const clear = (c: string) => Math.min(...taken.map((t) => apart(c, t)));
  const best = favourites.reduce((a, b) => (clear(a) > clear(b) ? a : b));
  assert.ok(clear(best) < MIN_APART);
  assert.deepEqual([...drawn], [best]);
});

test("with no other vaults, random draws exactly as before", () => {
  const a = seeded(21);
  const b = seeded(21);
  for (const source of ["any", "presets"] as const) {
    for (let i = 0; i < 200; i++) {
      assert.equal(randomColor({ source, favourites: [], current: null, taken: [], rng: a }), randomColor({ source, favourites: [], current: null, rng: b }));
    }
  }
});

test("the current colour is still never drawn again from the presets", () => {
  const rng = seeded(2);
  const current = preset("Canary");
  for (let i = 0; i < 500; i++) {
    assert.notEqual(randomColor({ source: "presets", favourites: [], current, taken: [preset("Jay")], rng }), current);
  }
});

test("a vault's entry holds its colour and the day, and nothing else", () => {
  const raw = entryFor("#0f9d8a", NOW);
  assert.deepEqual(JSON.parse(raw), { color: "#0f9d8a", seen: "2026-12-18" });
  assert.deepEqual(readEntry(raw), { color: "#0f9d8a", seen: "2026-12-18" });
});

test("a damaged entry is ignored", () => {
  for (const raw of [null, "", "nonsense", "null", "[]", '{"color":"red","seen":"2026-12-18"}', '{"color":"#0f9d8a"}', '{"color":"#0f9d8a","seen":"soon"}', '{"color":"#0f9d8a","seen":7}']) {
    assert.equal(readEntry(raw), null, String(raw));
  }
});

test("other vaults' colours leave out this vault, stale entries and anything that is not an entry", () => {
  const entries = new Map([
    ["plumage-vault-me", entryFor("#111111", NOW)],
    ["plumage-vault-a", entryFor("#0f9d8a", daysAgo(3))],
    ["plumage-vault-b", entryFor("#d63a2e", daysAgo(STALE_DAYS))],
    ["plumage-vault-old", entryFor("#2560d6", daysAgo(STALE_DAYS + 1))],
    ["plumage-vault-bad", "{"],
    ["plumage-vault-copy", entryFor("#0f9d8a", NOW)],
  ]);
  assert.deepEqual(othersColours(entries, "plumage-vault-me", NOW), ["#0f9d8a", "#d63a2e"]);
  assert.deepEqual(othersColours(new Map(), "plumage-vault-me", NOW), []);
  // A clock put back does not hide a vault.
  assert.deepEqual(othersColours(new Map([["plumage-vault-a", entryFor("#0f9d8a", NOW)]]), null, daysAgo(30)), ["#0f9d8a"]);
});

test("only other vaults' entries older than six months are to be deleted", () => {
  const entries = new Map([
    ["plumage-vault-me", entryFor("#111111", daysAgo(400))],
    ["plumage-vault-a", entryFor("#0f9d8a", daysAgo(3))],
    ["plumage-vault-b", entryFor("#d63a2e", daysAgo(STALE_DAYS))],
    ["plumage-vault-old", entryFor("#2560d6", daysAgo(STALE_DAYS + 1))],
    ["plumage-vault-older", entryFor("#2560d6", daysAgo(900))],
    ["plumage-vault-bad", "{"],
  ]);
  assert.deepEqual(staleKeys(entries, "plumage-vault-me", NOW), ["plumage-vault-old", "plumage-vault-older"]);
  assert.deepEqual(staleKeys(new Map(), null, NOW), []);
});

test("the saved list is read back as written, and a damaged one is no list", () => {
  const list = { id: "1766059200000", colours: ["#112233", "#445566"] };
  assert.deepEqual(readSaved(writeSaved(list)), list);
  for (const raw of [null, "", "{", "[]", '{"colours":["#112233"]}', '{"id":"x","colours":"#112233"}']) assert.equal(readSaved(raw), null, String(raw));
  assert.deepEqual(readSaved('{"id":"x","colours":["#ABC","nope","#aabbcc",3]}'), { id: "x", colours: ["#aabbcc"] });
});

test("the first vault to open starts the shared list with its own saved colours", () => {
  assert.deepEqual(joinSaved(null, ["#112233"], null, "new"), { list: { id: "new", colours: ["#112233"] }, write: true });
});

test("a vault that has not joined the list adds its own colours once, without duplicates", () => {
  const shared = { id: "one", colours: ["#112233", "#445566"] };
  assert.deepEqual(joinSaved(shared, ["#445566", "#778899"], null, "new"), { list: { id: "one", colours: ["#112233", "#445566", "#778899"] }, write: true });
  assert.deepEqual(joinSaved(shared, ["#445566"], null, "new"), { list: shared, write: false });
});

test("a vault that has joined takes the shared list as it is, so a colour removed elsewhere stays removed", () => {
  const shared = { id: "one", colours: ["#112233"] };
  assert.deepEqual(joinSaved(shared, ["#112233", "#445566"], "one", "new"), { list: shared, write: false });
});

test("after the store is lost, each vault puts its copy back into the new list", () => {
  const first = joinSaved(null, ["#112233"], "one", "two");
  assert.deepEqual(first.list, { id: "two", colours: ["#112233"] });
  const second = joinSaved(first.list, ["#112233", "#445566"], "one", "three");
  assert.deepEqual(second, { list: { id: "two", colours: ["#112233", "#445566"] }, write: true });
});

/** Colours all through the range any colour is drawn from, close enough together to leave no room between them. */
function grid(): string[] {
  const colours: string[] = [];
  for (let r = 0; r < 256; r += 17) {
    for (let g = 0; g < 256; g += 17) {
      for (let b = 0; b < 256; b += 17) colours.push("#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join(""));
    }
  }
  return colours;
}
