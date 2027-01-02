import type { Challenge, EventNews, Reward } from "../types";

/** Halfway, finished or a new look. The daily quests are mentioned where the check-in happens. */
const wonBig = (event: Reward["event"]) => !!event && (event.completed || event.newStage !== null || event.quests.some(({ quest }) => quest === "HALFWAY"));

/** Worth more than the small feedback in the row itself. The very first step has its own place on the dashboard (FirstSteps). */
export const isMilestone = (reward: Reward | null | undefined): reward is Reward =>
  !!reward &&
  (reward.newLevel !== null || reward.achievements.some(({ id }) => id !== "FIRST_STEP") || reward.challengeCompleted || wonBig(reward.event));

/** The latest numbers, with everything that was won along the way. */
const combineNews = (news: EventNews[]): EventNews | null => {
  const last = news.at(-1);
  return last
    ? {
        ...last,
        completed: news.some(({ completed }) => completed),
        quests: news.flatMap(({ quests }) => quests),
        newStage: news.reduce<number | null>((stage, { newStage }) => newStage ?? stage, null),
        unlocked: news.flatMap(({ unlocked }) => unlocked),
        achievements: news.flatMap(({ achievements }) => achievements),
      }
    : null;
};

/** Several check-ins that were sent together get one celebration. */
export const combineRewards = (rewards: Reward[]): Reward | null => {
  if (rewards.length === 0) return null;
  const highest = rewards.reduce((a, b) => ((b.newLevel ?? 0) > (a.newLevel ?? 0) ? b : a));
  return {
    xp: rewards.reduce((sum, { xp }) => sum + xp, 0),
    newLevel: highest.newLevel,
    newLevelName: highest.newLevelName,
    achievements: rewards.flatMap(({ achievements }) => achievements),
    challengeCompleted: rewards.some(({ challengeCompleted }) => challengeCompleted),
    event: combineNews(rewards.flatMap(({ event }) => event ?? [])),
  };
};

const times = (n: number) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);

/** The challenge in words. What was missed is never counted out loud. */
export const describeChallenge = (challenge: Challenge): { title: string; text: string } => {
  const { habitTitle, target, planned, done, remaining, completed } = challenge;
  if (completed) return { title: "You did it", text: `${done} sessions this week. A new challenge starts on Monday.` };
  const title = habitTitle ? `${habitTitle}: show up ${times(target)}` : `Show up ${times(target)} this week`;
  const left = target - done;
  if (remaining < left) {
    return { title, text: "There aren't enough planned days left for this one, and that's fine. A new challenge starts on Monday." };
  }
  if (done === 0) return { title, text: `Out of ${planned} planned this week. Small versions count too.` };
  return { title, text: `${left} more to go, and ${remaining} planned ${remaining === 1 ? "session" : "sessions"} left to do it.` };
};
