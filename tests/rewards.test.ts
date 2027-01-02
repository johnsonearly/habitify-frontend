import assert from "node:assert/strict";
import { test } from "node:test";

import { doneMessage, todayMessage } from "../src/utils/encourage.ts";
import { combineRewards, describeChallenge, isMilestone } from "../src/utils/rewards.ts";
import type { Challenge, HabitDTO, Reward } from "../src/types";

const reward = (changes: Partial<Reward> = {}): Reward => ({
  xp: 10, newLevel: null, newLevelName: null, achievements: [], challengeCompleted: false, event: null, ...changes,
});
const challenge = (changes: Partial<Challenge> = {}): Challenge => ({
  weekStart: "2026-06-01", endsOn: "2026-06-07", habitTitle: null, target: 4, planned: 5, done: 0, remaining: 5, completed: false, ...changes,
});
const habit = (changes: Partial<HabitDTO> = {}) =>
  ({ plannedToday: true, completedToday: false, todayStatus: null, paused: false, missedDate: null, ...changes }) as HabitDTO;

test("an ordinary check-in is not a milestone", () => {
  assert.equal(isMilestone(reward()), false);
  assert.equal(isMilestone(undefined), false); // an older backend
  assert.equal(isMilestone(reward({ newLevel: 2 })), true);
  assert.equal(isMilestone(reward({ challengeCompleted: true })), true);
  const badge = (id: "FIRST_STEP" | "FULL_WEEK") => ({ id, title: "", condition: "", earnedOn: "2026-06-01", done: null, goal: null });
  assert.equal(isMilestone(reward({ achievements: [badge("FULL_WEEK")] })), true);
  assert.equal(isMilestone(reward({ achievements: [badge("FIRST_STEP")] })), false); // the dashboard has its own message
});

test("check-ins sent together are celebrated once", () => {
  assert.equal(combineRewards([]), null);
  const both = combineRewards([reward({ newLevel: 2, newLevelName: "Finding your feet" }), reward({ challengeCompleted: true })]);
  assert.deepEqual(both, reward({ xp: 20, newLevel: 2, newLevelName: "Finding your feet", challengeCompleted: true, event: null }));
});

test("messages change every time and only say what is true", () => {
  const at = (turn: number, streak: number) => doneMessage({ missedDate: null }, { streak }, turn);
  for (let turn = 0; turn < 12; turn++) assert.notEqual(at(turn, 5), at(turn + 1, 5));
  for (let turn = 0; turn < 12; turn++) assert.doesNotMatch(at(turn, 1), /another|Consistency/);
  assert.equal(doneMessage({ missedDate: "2026-06-01" }, { streak: 1 }, 3), "Good to see you back at it.");
});

test("the day's message follows what was done", () => {
  const done = habit({ completedToday: true, todayStatus: "COMPLETED" });
  assert.match(todayMessage([habit()]), /next small step/);
  assert.match(todayMessage([habit({ missedDate: "2026-06-01" })]), /doesn't erase/);
  assert.match(todayMessage([done, habit({ missedDate: "2026-06-01" })]), /making progress/);
  assert.match(todayMessage([done]), /Well played/);
  assert.match(todayMessage([done, habit({ todayStatus: "SKIPPED" })]), /That's everything/);
});

test("the challenge is described without blame", () => {
  assert.equal(describeChallenge(challenge()).title, "Show up 4 times this week");
  assert.equal(describeChallenge(challenge({ habitTitle: "Read", target: 2 })).title, "Read: show up twice");
  assert.equal(describeChallenge(challenge({ done: 3, remaining: 1 })).text, "1 more to go, and 1 planned session left to do it.");
  assert.match(describeChallenge(challenge({ done: 1, remaining: 2 })).text, /that's fine/);
  assert.match(describeChallenge(challenge({ done: 4, completed: true, remaining: 0 })).title, /You did it/);
});
