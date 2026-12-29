import assert from "node:assert/strict";
import { test } from "node:test";

import { EMPTY_PLAN, cuePrefix, describePlan, describeReminder, describeSchedule, describeDays, tidyPlan } from "../src/utils/plan.ts";

test("reads a plan back as a sentence", () => {
  const plan = { title: "Read", targetMinutes: 20, cue: "After I finish dinner.", location: "desk" };
  assert.equal(describePlan(plan), "After I finish dinner, I'll read for 20 minutes at desk.");
  assert.equal(describePlan({ title: "DIY", targetMinutes: 1, cue: null, location: "at home" }), "I'll DIY for 1 minute at home.");
});

test("names the days", () => {
  assert.equal(describeDays(["FRIDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY"]), "Weekdays");
  assert.equal(describeDays(["MONDAY"]), "Mondays");
  assert.equal(describeDays(["WEDNESDAY", "MONDAY"]), "Mon, Wed");
});

test("an exact time wins over a part of the day", () => {
  const plan = { ...EMPTY_PLAN, preferredTime: "EVENING" as const };
  assert.equal(describeSchedule(plan), "Every day in the evening");
  assert.equal(describeSchedule({ ...plan, plannedAt: "19:30" }), "Every day at 7:30 PM");
});

test("a reminder needs a time", () => {
  assert.equal(describeReminder({ plannedAt: null, reminderMinutesBefore: 10 }), null);
  assert.equal(describeReminder({ plannedAt: "19:00", reminderMinutesBefore: null }), null);
  assert.equal(describeReminder({ plannedAt: "19:00", reminderMinutesBefore: 0 }), "Reminder at the time");
});

test("a duration typed into the title becomes the duration", () => {
  const tidy = tidyPlan({ ...EMPTY_PLAN, title: " Read for 20 minutes. " });
  assert.equal(tidy.title, "Read");
  assert.equal(tidy.targetMinutes, 20);
});

test("a new plan shares nothing", () => {
  assert.equal(EMPTY_PLAN.joinSquad, false);
  assert.ok(Object.values(EMPTY_PLAN.sharing).every((shared) => shared === false));
});

test("a cue can be an event or something you do", () => {
  const read = { title: "Read", targetMinutes: 20, location: null };
  assert.equal(describePlan({ ...read, cue: "breakfast" }), "After breakfast, I'll read for 20 minutes.");
  assert.equal(describePlan({ ...read, cue: "After breakfast" }), "After breakfast, I'll read for 20 minutes.");
  assert.equal(describePlan({ ...read, cue: "I get home" }), "After I get home, I'll read for 20 minutes.");
  assert.equal(describePlan({ ...read, cue: "getting home" }), "After getting home, I'll read for 20 minutes.");
  assert.equal(cuePrefix("my last class"), "After");
  assert.equal(cuePrefix("bring the kids to school"), "After I");
  assert.equal(cuePrefix("work out"), "After I");
});
