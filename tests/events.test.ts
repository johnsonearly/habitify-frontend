import assert from "node:assert/strict";
import { test } from "node:test";

import { block, boundsOf, shade } from "../src/components/event/art/blocks.ts";
import { chest, mascot, plot, town, trophy } from "../src/components/event/art/huss.ts";
import { AVATAR_SIZE, STAGE_LOOKS, avatar, avatarScene } from "../src/components/event/art/avatar.ts";
import { cardAlt } from "../src/components/event/drawCard.ts";
import { doneMessage } from "../src/utils/encourage.ts";
import { canJoin, cardHeadlines, dayNumber, describeDates, describeQuest, describeRank, describeScore, describeStanding, describeTimeLeft, hasPlans, laneFor, momentOf, nextMoment, nextStage, statusOn, storyFor, timeLeft, usualStageGoals, usualTarget } from "../src/utils/events.ts";
import { combineRewards, isMilestone } from "../src/utils/rewards.ts";
import type { EventNews, HabitDTO, LiveEvent, Participation, Quest, Reward } from "../src/types";

const part = (changes: Partial<Participation> = {}): Participation => ({
  status: "UNDER_WAY", joinedOn: "2026-06-01", completedOn: null, lane: "GROWTH", habitIds: [], displayName: "Player 1234", showName: false, canChoose: false, needsHabit: false,
  target: 5, done: 1, remaining: 5, score: { completed: 1, counted: 1, percent: 100, toRank: 3 }, calendar: [], today: [], week: null, journey: [], achievements: [],
  avatar: { stage: 2, stageGoals: [0, 1, 2, 4, 5], look: {}, items: [] }, questsCompleted: 2, xpEarned: 10, feedback: null, ...changes,
});
const event = (participation: Participation | null = null, changes: Partial<LiveEvent> = {}): LiveEvent => ({
  id: "huss-mode", theme: "huss", name: "HUSS MODE", description: "", days: 7, startsOn: "2026-06-01", endsOn: "2026-06-07", opensOn: "2026-05-28", lastJoinDay: "2026-06-06",
  status: "ACTIVE", quests: [], results: null, participation, ...changes,
});

test("an event opens, starts and ends by the viewer's own date", () => {
  assert.deepEqual(["2026-05-27", "2026-05-28", "2026-05-31", "2026-06-01", "2026-06-07", "2026-06-08", "2026-06-14", "2026-06-15"].map((day) => statusOn(event(), day)), [
    "UPCOMING", "REGISTRATION", "REGISTRATION", "ACTIVE", "ACTIVE", "ENDED", "ENDED", "EXPIRED",
  ]);
  assert.equal(nextMoment(event(), "2026-05-28")?.getTime(), new Date(2026, 5, 1).getTime()); // the start
  const joinable = (today: string) => canJoin({ status: statusOn(event(), today), lastJoinDay: event().lastJoinDay }, today);
  assert.deepEqual(["2026-05-27", "2026-05-28", "2026-06-06", "2026-06-07", "2026-06-08"].map(joinable), [false, true, true, false, false]);
  assert.deepEqual(["2026-05-28", "2026-06-01", "2026-06-07", "2026-06-09"].map((day) => dayNumber(event(), day)), [1, 1, 7, 7]);
  assert.equal(nextMoment(event(), "2026-05-20")?.getTime(), new Date(2026, 4, 28).getTime());
  assert.equal(nextMoment(event(), "2026-06-07")?.getTime(), new Date(2026, 5, 8).getTime()); // the last day counts in full
  assert.equal(nextMoment(event(), "2026-06-08"), null);
  assert.equal(statusOn(event(null, { endsOn: "2026-06-10" }), "2026-06-08"), "ACTIVE"); // extended
});

test("the countdown counts down to zero", () => {
  const to = new Date(2026, 5, 8);
  assert.deepEqual(timeLeft(to, new Date(2026, 5, 5, 20, 59, 30)), { days: 2, hours: 3, minutes: 0, seconds: 30 });
  assert.deepEqual(timeLeft(to, new Date(2026, 5, 7, 23, 59, 59, 500)), { days: 0, hours: 0, minutes: 0, seconds: 1 });
  assert.equal(timeLeft(to, to), null);
  assert.equal(describeTimeLeft({ days: 1, hours: 2, minutes: 5, seconds: 9 }), "1 day and 2 hours");
  assert.equal(describeTimeLeft({ days: 0, hours: 1, minutes: 1, seconds: 9 }), "1 hour and 1 minute");
  assert.equal(describeTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 9 }), "less than a minute");
});

test("the dates are told in one line", () => {
  assert.equal(describeDates(event()), "1–7 June");
  assert.equal(describeDates({ startsOn: "2027-01-29", endsOn: "2027-02-04" }), "29 January – 4 February");
});

test("the dashboard only speaks of an event while it matters", () => {
  assert.equal(momentOf(event(), "2026-05-20"), null);
  assert.equal(momentOf(event(), "2026-05-26"), "upcoming");
  // A week to join: it's announced before that week, not only from its first day
  const early = { ...event(), opensOn: "2026-05-25", startsOn: "2026-06-01" };
  assert.equal(momentOf(early, "2026-05-24"), "upcoming");
  assert.equal(momentOf(early, "2026-05-18"), "upcoming");
  assert.equal(momentOf(early, "2026-05-17"), null);
  assert.equal(momentOf(event(), "2026-05-29"), "invitation");
  assert.equal(momentOf(event(part()), "2026-05-29"), "waiting");
  assert.equal(momentOf(event(), "2026-06-06"), "invitation");
  assert.equal(momentOf(event(), "2026-06-07"), null); // too late to join
  assert.equal(momentOf(event(), "2026-06-08"), null);
  assert.equal(momentOf(event(part()), "2026-06-03"), "under-way");
  assert.equal(momentOf(event(part({ status: "COMPLETED" })), "2026-06-06"), "completed");
  assert.equal(momentOf(event(part({ status: "COMPLETED" })), "2026-06-10"), "completed");
  assert.equal(momentOf(event(part({ status: "ENDED" })), "2026-06-10"), "ended");
  assert.equal(momentOf(event(part({ status: "ENDED" })), "2026-06-11"), null);
});

test("standing is told without counting what was missed", () => {
  assert.match(describeStanding(part({ done: 0 })), /Show up on 5 days/);
  assert.match(describeStanding(part()), /4 more days/);
  assert.match(describeStanding(part({ done: 4 })), /ONE MORE DAY/);
  assert.match(describeStanding(part({ remaining: 1 })), /that's fine/);
  for (const p of [part(), part({ remaining: 0 }), part({ status: "ENDED" }), part({ status: "ENDED", done: 0 }), part({ status: "COMPLETED" })]) {
    assert.doesNotMatch(describeStanding(p), /miss|fail|lost|undefined/i);
  }
});

test("every quest has its words, with and without a goal", () => {
  for (const quest of ["SHOW_UP", "ALL_IN", "COMEBACK", "GOOD_WEEK", "REFLECT", "FIRST_FIVE", "HALFWAY", "FINISH"] as Quest[]) {
    for (const goal of [undefined, 1, 3]) {
      const { title, text } = describeQuest(quest, goal);
      assert.ok(title && text);
      assert.doesNotMatch(text, /undefined|1 days/);
    }
  }
  assert.match(describeQuest("ALL_IN", 3).text, /all 3 habits/);
  assert.match(describeQuest("ALL_IN", 1).text, /full session/);
  assert.deepEqual([7, 10, 14, 30, 2].map(usualTarget), [5, 8, 11, 24, 2]);
  assert.deepEqual(usualStageGoals(30), [0, 3, 9, 16, 24]);
});

test("only someone with something planned walks straight in", () => {
  const habit = (nextDate: string | null, paused = false) => ({ nextDate, paused }) as HabitDTO;
  assert.equal(hasPlans([]), false);
  assert.equal(hasPlans([habit(null), habit("2026-06-03", true)]), false);
  assert.equal(hasPlans([habit("2026-06-03")]), true);
});

test("the card only says what is true, and never names a habit", () => {
  const stages = ["Rookie", "Started", "Grinder", "Locked in", "Legend"];
  const headlines = (changes: Partial<Participation>) => cardHeadlines("HUSS MODE", part(changes), stages);
  const at = (stage: number) => ({ ...part().avatar, stage });
  assert.deepEqual(headlines({ done: 1, avatar: at(1) }), ["1 day of showing up.", "I'm in HUSS MODE."]);
  assert.ok(headlines({ done: 2 }).includes("My avatar evolved."));
  assert.deepEqual(headlines({ status: "COMPLETED", done: 24, avatar: at(5) }), ["I completed HUSS MODE.", "24 days of showing up.", "Legend unlocked.", "Consistency unlocked."]);
  assert.deepEqual(headlines({ status: "ENDED", done: 2, avatar: at(1) }), ["2 days of showing up."]);
  const story = (title: string, category: HabitDTO["category"]) => storyFor({ title, category });
  assert.equal(story("Work out", "HEALTH_FITNESS"), "fitness");
  assert.equal(story("Read 10 pages", "LEARNING_EDUCATION"), "reading");
  assert.equal(story("Study", "LEARNING_EDUCATION"), "student");
  assert.equal(story("Stay sober", "ADDICTION_AND_RECOVERY"), "entrepreneur");
  const text = { headline: "I survived HUSS MODE.", eventName: "HUSS MODE", dates: "1–7 June", stage: "Grinder", numbers: [{ value: 5, label: "days" }], story: { others: "outside", me: "I'm building something." }, cheer: "HUSS!", name: null };
  assert.equal(cardAlt(text), "I survived HUSS MODE. HUSS MODE on SquadUp, 1–7 June. My avatar: Grinder. 5 days. In this town, everybody is outside except me. I'm building something. HUSS!");
});

test("an event changes the words of a check-in, and only its big moments are milestones", () => {
  const voice = (done: number) => ({ done, reactions: ["first", "a", "b"] });
  assert.equal(doneMessage({ missedDate: null }, { streak: 1 }, 5, voice(1)), "first");
  assert.notEqual(doneMessage({ missedDate: null }, { streak: 1 }, 5, voice(2)), doneMessage({ missedDate: null }, { streak: 1 }, 6, voice(3)));
  const news = (changes: Partial<EventNews> = {}): EventNews => ({ id: "huss-mode", theme: "huss", name: "HUSS MODE", done: 1, target: 5, completed: false, quests: [{ quest: "SHOW_UP", xp: 5 }], newStage: null, look: {}, unlocked: [], achievements: [], ...changes });
  const reward = (event: EventNews): Reward => ({ xp: 15, newLevel: null, newLevelName: null, achievements: [], challengeCompleted: false, event });
  assert.equal(isMilestone(reward(news())), false);
  assert.equal(isMilestone(reward(news({ quests: [{ quest: "HALFWAY", xp: 20 }] }))), true);
  assert.equal(isMilestone(reward(news({ completed: true }))), true);
  assert.equal(isMilestone(reward(news({ newStage: 2 }))), true);
  const evolved = combineRewards([reward(news({ newStage: 2, unlocked: ["HOODIE"] })), reward(news({ done: 2, unlocked: ["CAP"] }))]);
  assert.deepEqual([evolved?.event?.newStage, evolved?.event?.unlocked, evolved?.event?.done], [2, ["HOODIE", "CAP"], 2]);
  // Sent together after being offline
  const both = combineRewards([reward(news({ completed: true, done: 5 })), reward(news({ done: 5, quests: [{ quest: "ALL_IN", xp: 5 }] }))]);
  assert.equal(both?.event?.completed, true);
  assert.deepEqual(both?.event?.quests.map(({ quest }) => quest), ["SHOW_UP", "ALL_IN"]);
});

test("the world is built from sound blocks", () => {
  assert.equal(block(0, 0, 0, 1, 1, 1, "#00ff00").length, 3);
  assert.equal(shade("#808080", 1), "#ffffff");
  const pictures = [AVATAR_SIZE, ...STAGE_LOOKS.flatMap((look) => [avatar(look), avatar(look, "cheering"), avatarScene(look)]), avatar({ SKIN: "SKIN_6", HAIR: "HAIR_LOCS", EXTRA: "MEDAL", AURA: "STARDUST" }), town(), mascot(), mascot(0, 0, "cheering"), mascot(0, 0, "resting"), chest(true), chest(false), trophy(true), trophy(false), ...(["lit", "today", "ahead", "dark", "park", "empty"] as const).map((kind) => plot(kind, 3))];
  for (const parts of pictures) {
    for (const { points, fill } of parts.flatMap(({ shapes }) => shapes)) {
      assert.ok(points.length >= 6 && points.every(Number.isFinite));
      assert.match(fill, /^#[0-9a-f]{6}$/i);
    }
    assert.ok(boundsOf(parts).every(Number.isFinite));
  }
});

test("score, rank and the next stage are told as something to go for", () => {
  assert.deepEqual(nextStage(part()), { stage: 3, goal: 2, left: 1 });
  assert.equal(nextStage(part({ done: 5, avatar: { ...part().avatar, stage: 5 } })), null);
  assert.equal(describeScore({ completed: 5, counted: 6, percent: 83.3 }), "5 of 6 planned sessions");
  assert.equal(describeScore({ completed: 0, counted: 0, percent: null }), "Your first session sets it");
  const me = (rank: number | null, toNext: number | null = null, toRank = 0) => ({ rank, toNext, toRank });
  assert.match(describeRank(me(12, 3), "Fitness", false).title, /#12 in Fitness/);
  assert.match(describeRank(me(12, 3), "Fitness", false).text, /3 points from the next place/);
  assert.match(describeRank(me(2, 1), "Fitness", false).text, /1 point from/);
  assert.match(describeRank(me(null, null, 1), "Fitness", false).text, /^1 more session to count/);
  for (const [rank, final] of [[me(1), false], [me(40, 2), false], [me(null, null, 3), false], [me(null), true], [me(9), true]] as const) {
    const { title, text } = describeRank(rank, "Fitness", final);
    assert.doesNotMatch(`${title} ${text}`, /fail|lost|behind|worst|null|undefined/i);
  }
  assert.deepEqual([laneFor("NUTRITION"), laneFor("CREATIVITY"), laneFor("FINANCE"), laneFor("ADDICTION_AND_RECOVERY"), laneFor(null)], ["FITNESS", "LEARNING", "PRODUCTIVITY", "WELLNESS", "GROWTH"]);
});
