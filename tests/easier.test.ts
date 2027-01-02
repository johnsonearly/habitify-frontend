import assert from "node:assert/strict";
import { test } from "node:test";

import { guessCategory, ideasFor } from "../src/components/createhabit/suggestions.ts";
import { couldBeEasier } from "../src/utils/easier.ts";
import type { HabitDTO } from "../src/types";

const habit = (completed: number, minimum = 0, changes: Partial<HabitDTO> = {}) =>
  ({ paused: false, cue: null, minimumAction: null, backupPlan: null, last30Days: { completed, minimum }, ...changes }) as HabitDTO;

test("the helpful extras are offered after a few sessions, and only while the plan has none", () => {
  assert.equal(couldBeEasier([habit(2)]), null);
  assert.ok(couldBeEasier([habit(1), habit(2, 1)]));
  assert.equal(couldBeEasier([habit(9, 0, { cue: "finish breakfast" })]), null);
  assert.equal(couldBeEasier([habit(9, 0, { paused: true })]), null);
});

test("the habit itself decides its category, what someone picked first only fills in", () => {
  assert.equal(guessCategory("Read 10 pages", "fitness"), "LEARNING_EDUCATION");
  assert.equal(guessCategory("Do the thing", "fitness"), "HEALTH_FITNESS");
  assert.equal(guessCategory("Do the thing", "other"), "GENERAL");
  assert.equal(guessCategory("Do the thing"), "GENERAL");
  assert.ok(ideasFor("reading").includes("Read 10 pages"));
  assert.ok(ideasFor(null).length > 0);
});
