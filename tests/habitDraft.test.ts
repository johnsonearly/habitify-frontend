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

const draft = { plan: { ...EMPTY_PLAN, title: "Read", cue: "breakfast" }, withStages: true, focus: "reading" as const, step: 2 };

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

test("a draft from the older form opens on the step that has its question now", () => {
  const before = (step: number) => stored.set("habit_draft", JSON.stringify({ plan: draft.plan, withStages: false, step, owner: null }));
  for (const [old, now] of [[0, 1], [1, 2], [2, 2]]) {
    before(old);
    assert.equal(readDraft(null)?.step, now);
    assert.equal(readDraft(null)?.focus, null);
  }
});

test("anything unreadable is ignored", () => {
  for (const junk of ["{", "null", "[]", '{"plan":{}}']) {
    stored.set("habit_draft", junk);
    assert.equal(readDraft(null), null);
  }
});

test("the scenes before an event come back where they were left", () => {
  const game = { scene: "days", lane: "LEARNING", habitIds: [], skin: "SKIN_2", hair: "HAIR_BUN", showName: false, before: ["a"], made: null } as const;
  saveDraft({ ...draft, game: { ...game, habitIds: [], before: ["a"] } }, null, true);
  assert.deepEqual(readDraft("maya")?.game, game);

  stored.set("habit_draft", JSON.stringify({ plan: draft.plan, step: 1, focus: null, game: { scene: "boss-fight" } }));
  assert.equal(readDraft(null)?.game, undefined);
  assert.equal(readDraft(null)?.plan.title, "Read");
});
