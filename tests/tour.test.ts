import assert from "node:assert/strict";
import { test } from "node:test";

import { placeCard, visibleBox } from "../src/components/tour/placeCard.ts";
import { tourSteps } from "../src/components/tour/tourSteps.ts";
import type { HabitDTO } from "../src/types";

const habit = { plannedToday: true } as HabitDTO;

test("without habits the tour starts at adding one and never mentions checking in", () => {
  const steps = tourSteps([]);
  assert.match(steps[0].targets[0], /first-habit/);
  assert.ok(steps.every((step) => !/tap the circle/i.test(step.text)));
});

test("with habits it covers all six parts, and speaks of one habit when there is one", () => {
  assert.equal(tourSteps([habit]).length, 6);
  assert.match(tourSteps([habit])[0].text, /^Your habit shows/);
  assert.match(tourSteps([habit, habit])[0].text, /^The habits you planned/);
  assert.match(tourSteps([{ plannedToday: false } as HabitDTO])[0].text, /free day/);
});

test("the card always stays on the screen", () => {
  const card = { width: 340, height: 190 };
  for (const screen of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    const small = { width: Math.min(card.width, screen.width - 24), height: card.height };
    for (let top = -300; top < screen.height + 300; top += 37)
      for (const height of [10, 200, 2000]) {
        const box = visibleBox({ top, left: screen.width - 60, width: 200, height }, screen);
        const at = placeCard(box, small, screen);
        assert.ok(at.top >= 12 && at.top + small.height <= screen.height - 12, JSON.stringify({ screen, top, at }));
        assert.ok(at.left >= 12 && at.left + small.width <= screen.width - 12);
      }
  }
});
