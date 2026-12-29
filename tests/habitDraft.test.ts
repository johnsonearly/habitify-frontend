import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import { readDraft, saveDraft } from "../src/utils/habitDraft.ts";
import { EMPTY_PLAN } from "../src/utils/plan.ts";

const stored = new Map<string, string>();
globalThis.sessionStorage = {
  getItem: (key: string) => stored.get(key) ?? null,
  setItem: (key: string, value: string) => void stored.set(key, value),
  removeItem: (key: string) => void stored.delete(key),
} as Storage;
beforeEach(() => stored.clear());

const draft = { plan: { ...EMPTY_PLAN, title: "Read", cue: "breakfast" }, withStages: true, step: 2 };

test("a visitor's draft comes back whole for whoever signs in", () => {
  saveDraft(draft, null, true);
  assert.deepEqual(readDraft("maya"), { ...draft, owner: null, waiting: true });
});

test("a draft written under one account is never handed to another", () => {
  saveDraft(draft, "maya", true);
  assert.equal(readDraft("maya")?.plan.title, "Read");
  assert.equal(readDraft("ben"), null);
  assert.equal(readDraft("maya"), null); // and it's gone
});

test("anything unreadable is ignored", () => {
  for (const junk of ["{", "null", "[]", '{"plan":{}}']) {
    stored.set("habit_draft", junk);
    assert.equal(readDraft(null), null);
  }
});
