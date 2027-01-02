import assert from "node:assert/strict";
import { test } from "node:test";

import { birthDateProblem } from "../src/utils/age.ts";

test("someone can join from their eighteenth birthday", () => {
  const today = "2026-06-15";
  assert.equal(birthDateProblem("2008-06-15", today), null);
  assert.match(birthDateProblem("2008-06-16", today)!, /at least 18/);
  assert.match(birthDateProblem("2026-06-15", today)!, /at least 18/);
  assert.match(birthDateProblem("2026-06-16", today)!, /future/);
  assert.match(birthDateProblem("", today)!, /Enter/);
});

test("leap day birthdays count from the first of March, as in the backend", () => {
  assert.match(birthDateProblem("2008-02-29", "2026-02-28")!, /at least 18/);
  assert.equal(birthDateProblem("2008-02-29", "2026-03-01"), null);
  assert.equal(birthDateProblem("2010-02-28", "2028-02-29"), null);
  assert.match(birthDateProblem("2010-03-01", "2028-02-29")!, /at least 18/);
});
