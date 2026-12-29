import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import { addPending, clearFailed, failPending, outcomeOf, readPending, removePending } from "../src/utils/pendingCheckIns.ts";

const stored = new Map<string, string>();
globalThis.localStorage = {
  getItem: (key: string) => stored.get(key) ?? null,
  setItem: (key: string, value: string) => void stored.set(key, value),
  removeItem: (key: string) => void stored.delete(key),
} as Storage;
beforeEach(() => stored.clear());

const item = { habitId: "read", minimum: false, date: "2026-12-29", state: "waiting" as const };

test("one person's waiting check-ins are never another's", () => {
  addPending("maya", item);
  assert.deepEqual(readPending("maya"), [item]);
  assert.deepEqual(readPending("ben"), []);
  assert.deepEqual(readPending(null), []);
});

test("a habit waits once, and cancelling leaves nothing behind", () => {
  addPending("maya", { ...item, minimum: true });
  addPending("maya", item);
  assert.deepEqual(readPending("maya"), [item]);
  removePending("maya", "read");
  assert.equal(stored.size, 0);
});

test("only failed ones are cleared after telling the person", () => {
  addPending("maya", item);
  addPending("maya", { ...item, habitId: "walk" });
  failPending("maya", "read");
  assert.equal(readPending("maya")[0].state, "failed");
  clearFailed("maya");
  assert.deepEqual(readPending("maya").map((i) => i.habitId), ["walk"]);
});

test("an answer that got lost isn't a failure, and a dead connection isn't a save", () => {
  assert.equal(outcomeOf(null), "saved");
  assert.equal(outcomeOf("conflict"), "saved");
  for (const kind of ["network", "server", "unauthenticated"]) assert.equal(outcomeOf(kind), "wait");
  for (const kind of ["invalid", "not-found", "forbidden"]) assert.equal(outcomeOf(kind), "failed");
});

test("anything unreadable is ignored", () => {
  for (const junk of ["{", "null", '{"a":1}', "[null, 3, {}]"]) {
    stored.set("squadup:pending:maya", junk);
    assert.deepEqual(readPending("maya"), []);
  }
});
