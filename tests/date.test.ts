import assert from "node:assert/strict";
import { test } from "node:test";

import { addDays, formatClock, formatDay, todayIso } from "../src/utils/date.ts";

test("adds days across months, years and clock changes", () => {
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2026-03-28", 2), "2026-03-30");
  assert.equal(addDays("2026-11-02", -7), "2026-10-26");
});

test("names days near today", () => {
  assert.equal(formatDay(todayIso()), "today");
  assert.equal(formatDay(addDays(todayIso(), 1)), "tomorrow");
  assert.equal(formatDay(addDays(todayIso(), -1)), "yesterday");
});

test("writes times the way reminders do", () => {
  assert.equal(formatClock("00:05"), "12:05 AM");
  assert.equal(formatClock("12:00"), "12 PM");
  assert.equal(formatClock("19:00"), "7 PM");
});
