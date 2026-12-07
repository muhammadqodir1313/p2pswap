import { test } from "node:test";
import assert from "node:assert/strict";

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
const { saveLearnIntent, takeLearnIntent } = await import("../src/lib/learn-intent.ts");

test("landing skill choice is returned once, then forgotten", () => {
  saveLearnIntent("Python");
  assert.equal(takeLearnIntent(), "Python");
  assert.equal(takeLearnIntent(), null);
});

test("clearing the landing choice removes it", () => {
  saveLearnIntent("Python");
  saveLearnIntent(null);
  assert.equal(takeLearnIntent(), null);
});

test("stale or unknown skills are ignored", () => {
  saveLearnIntent("Python");
  assert.equal(takeLearnIntent(Date.now() + 25 * 60 * 60 * 1000), null);
  store.set("peerswap:learn-intent", JSON.stringify({ skill: "Not a skill", at: Date.now() }));
  assert.equal(takeLearnIntent(), null);
  store.set("peerswap:learn-intent", "{broken");
  assert.equal(takeLearnIntent(), null);
});
