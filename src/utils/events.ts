import type { EventScore, EventStatus, HabitCategory, HabitDTO, Lane, LiveEvent, Participation, Quest } from "../types";
import { addDays, parseDay, todayIso } from "./date.ts";

/** How long before people can join, and after it ends, the dashboard mentions an event. */
const ANNOUNCED_DAYS = 7;
const AFTERGLOW_DAYS = 3;
/** How long everyone can still see an event that is over, the same as in the backend's LiveEvents. */
const SHOWN_AFTERWARDS_DAYS = 7;

/** Worked out again here, so a page that stays open past midnight (or starts from stored news) isn't behind. */
export const statusOn = ({ opensOn, startsOn, endsOn }: Pick<LiveEvent, "opensOn" | "startsOn" | "endsOn">, today = todayIso()): EventStatus => {
  if (today < opensOn) return "UPCOMING";
  if (today < startsOn) return "REGISTRATION";
  if (today <= endsOn) return "ACTIVE";
  return today <= addDays(endsOn, SHOWN_AFTERWARDS_DAYS) ? "ENDED" : "EXPIRED";
};

export const isOver = ({ status }: Pick<LiveEvent, "status">): boolean => status === "ENDED" || status === "EXPIRED";

/** Whether the gate is open for someone new. */
export const canJoin = ({ status, lastJoinDay }: Pick<LiveEvent, "status" | "lastJoinDay">, today = todayIso()): boolean =>
  status === "REGISTRATION" || (status === "ACTIVE" && today <= lastJoinDay);

/** The moment the countdown runs to: when people can join, the start, or the midnight after the last day. In the viewer's own time zone. */
export const nextMoment = (event: Pick<LiveEvent, "opensOn" | "startsOn" | "endsOn">, today = todayIso()): Date | null => {
  switch (statusOn(event, today)) {
    case "UPCOMING":
      return parseDay(event.opensOn);
    case "REGISTRATION":
      return parseDay(event.startsOn);
    case "ACTIVE":
      return parseDay(addDays(event.endsOn, 1));
    default:
      return null;
  }
};

/** What that moment is, in front of the countdown. */
export const momentLabel = (status: EventStatus): string =>
  status === "UPCOMING" ? "You can join in" : status === "REGISTRATION" ? "It starts in" : "Time left";

/** Which day of the event it is, from 1. */
export const dayNumber = ({ startsOn, days }: Pick<LiveEvent, "startsOn" | "days">, today = todayIso()): number =>
  Math.min(days, Math.max(1, Math.round((parseDay(today).getTime() - parseDay(startsOn).getTime()) / 86_400_000) + 1));

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/** Null once it's there. */
export const timeLeft = (to: Date, now: Date): TimeLeft | null => {
  const seconds = Math.ceil((to.getTime() - now.getTime()) / 1000);
  if (seconds <= 0) return null;
  return { days: Math.floor(seconds / 86_400), hours: Math.floor(seconds / 3600) % 24, minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60 };
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** "2 days and 4 hours": for reading out, so without the seconds. */
export const describeTimeLeft = ({ days, hours, minutes }: TimeLeft): string => {
  if (days > 0) return `${plural(days, "day")} and ${plural(hours, "hour")}`;
  if (hours > 0) return `${plural(hours, "hour")} and ${plural(minutes, "minute")}`;
  return minutes > 0 ? plural(minutes, "minute") : "less than a minute";
};

/** "4–10 January" or "29 January – 4 February" */
export const describeDates = ({ startsOn, endsOn }: Pick<LiveEvent, "startsOn" | "endsOn">): string => {
  const format = (iso: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", options).format(parseDay(iso));
  const end = format(endsOn, { day: "numeric", month: "long" });
  return startsOn.slice(0, 7) === endsOn.slice(0, 7) ? `${format(startsOn, { day: "numeric" })}–${end}` : `${format(startsOn, { day: "numeric", month: "long" })} – ${end}`;
};

export type EventMoment = "upcoming" | "invitation" | "waiting" | "under-way" | "completed" | "ended";

/** What the dashboard has to say about an event today, or null for nothing. */
export const momentOf = (event: LiveEvent, today = todayIso()): EventMoment | null => {
  const { participation, opensOn, endsOn, lastJoinDay } = event;
  const status = statusOn(event, today);
  if (!participation) {
    if (status === "UPCOMING") return today >= addDays(opensOn, -ANNOUNCED_DAYS) ? "upcoming" : null;
    return canJoin({ status, lastJoinDay }, today) ? "invitation" : null;
  }
  if (today > addDays(endsOn, AFTERGLOW_DAYS)) return null;
  if (status === "REGISTRATION") return "waiting";
  if (participation.status === "COMPLETED") return "completed";
  return status === "ACTIVE" ? "under-way" : "ended";
};

/** Where someone stands, without counting what was missed. */
export const describeStanding = ({ status, done, target, remaining }: Participation): string => {
  if (status === "COMPLETED") return `You showed up on ${plural(done, "day")}. The badge is yours.`;
  if (status === "ENDED") {
    return done > 0 ? `You showed up on ${plural(done, "day")}. Every one counts, and what you earned stays yours.` : "It wasn't the time for it, and that's fine.";
  }
  const left = target - done;
  if (remaining < left) return "The finish is out of reach this time, and that's fine. Every quest still pays.";
  if (done === 0) return `Show up on ${target} days and the badge is yours. Small versions count.`;
  return left === 1 ? "ONE MORE DAY and the badge is yours." : `${left} more days and the badge is yours.`;
};

/** The next thing the avatar gets, or null for a legend. */
export const nextStage = ({ done, avatar: { stage, stageGoals } }: Pick<Participation, "done" | "avatar">): { stage: number; goal: number; left: number } | null =>
  stage < stageGoals.length ? { stage: stage + 1, goal: stageGoals[stage], left: stageGoals[stage] - done } : null;

/** "83%", or "83.3%" when it isn't a whole number. */
export const formatPercent = (percent: number): string => `${percent}%`;

export const describeScore = ({ completed, counted, percent }: Pick<EventScore, "completed" | "counted" | "percent">): string =>
  percent === null ? "Your first session sets it" : `${completed} of ${plural(counted, "planned session")}`;

/** Where someone is in their lane. An invitation to go on, never a judgement. */
export const describeRank = (me: { rank: number | null; toRank: number; toNext: number | null }, lane: string, isFinal: boolean): { title: string; text: string } => {
  const { rank, toRank, toNext } = me;
  if (rank === null) {
    return isFinal
      ? { title: "You played your own game", text: "There weren't enough sessions for a rank, and everything you earned is yours." }
      : { title: "Warming up", text: `${plural(toRank, "more session")} to count, and you're on the board in ${lane}.` };
  }
  if (isFinal) return { title: `#${rank} in ${lane}`, text: "That's the final result." };
  if (rank === 1) return { title: `You're #1 in ${lane}`, text: "Top of the board. One day at a time." };
  return { title: `You're #${rank} in ${lane}`, text: `You're ${toNext} ${toNext === 1 ? "point" : "points"} from the next place.` };
};

/** The lane a habit fits in, the same as the backend's Lane.of. Only a suggestion. */
export const laneFor = (category: HabitCategory | null | undefined): Lane => {
  switch (category) {
    case "HEALTH_FITNESS":
    case "NUTRITION":
      return "FITNESS";
    case "LEARNING_EDUCATION":
    case "CREATIVITY":
      return "LEARNING";
    case "PRODUCTIVITY":
    case "FINANCE":
      return "PRODUCTIVITY";
    case "MENTAL_WELLNESS":
    case "ADDICTION_AND_RECOVERY":
      return "WELLNESS";
    default:
      return "GROWTH";
  }
};

/** A quest in words. `goal` is only known once someone is in. */
export const describeQuest = (quest: Quest, goal?: number): { title: string; text: string } => {
  switch (quest) {
    case "SHOW_UP":
      return { title: "Show up", text: "Do any one habit you planned today. Small versions count." };
    case "ALL_IN":
      if (goal === undefined) return { title: "Go all in", text: "Do everything you planned for the day." };
      return goal > 1 ? { title: "Full house", text: `Do ${goal === 2 ? "both" : `all ${goal}`} habits you planned today.` } : { title: "Go all in", text: "Do the full session today, not the small version." };
    case "COMEBACK":
      return { title: "The comeback", text: "Pick a habit back up after a missed day." };
    case "GOOD_WEEK":
      return { title: "A good week", text: goal ? `Show up on ${plural(goal, "day")} this week.` : "Show up on most of the days you planned this week." };
    case "REFLECT":
      return { title: "Look back", text: "Save your weekly reflection. It takes a minute." };
    case "FIRST_FIVE":
      return { title: goal && goal < 5 ? "First steps" : "First five", text: goal === 1 ? "Show up on your first day." : `Show up on your first ${goal ?? 5} days.` };
    case "HALFWAY":
      return { title: "Halfway chest", text: goal ? `Show up on ${plural(goal, "day")}.` : "Get halfway to your goal." };
    case "FINISH":
      return { title: "The finish", text: goal ? `Show up on ${plural(goal, "day")}.` : "Show up on most of your days and win the badge." };
  }
};

/** "5 of 7": about 80%, the same as the backend's LiveEventService.target. Only to explain it before someone joins. */
export const usualTarget = (days: number): number => Math.max(2, Math.floor((days * 4) / 5));

/** What each stage of the avatar usually takes, the same shares as in the backend's EventProgress. */
export const usualStageGoals = (days: number): number[] => [0, 10, 35, 65, 100].map((share) => Math.ceil((usualTarget(days) * share) / 100));

/** Which "In this town..." fits a habit. Only its category and a few plain words decide. */
export const storyFor = (habit: { title: string; category: HabitCategory | null } | undefined): string => {
  if (habit?.category === "HEALTH_FITNESS") return "fitness";
  if (habit?.category === "LEARNING_EDUCATION") return /\b(read|reading|book|books|chapter|pages?)\b/i.test(habit.title) ? "reading" : "student";
  return "entrepreneur"; // "I'm building something." is true of anything
};

/** Someone with nothing planned starts with a habit. Whether the plan is enough is up to the backend. */
export const hasPlans = (habits: HabitDTO[]): boolean => habits.some(({ paused, nextDate }) => !paused && nextDate !== null);

/** What the card can say. Only what is true: nobody completed an event they are still in the middle of. */
export const cardHeadlines = (name: string, { status, done, avatar }: Pick<Participation, "status" | "done" | "avatar">, stages: string[]): string[] => {
  const showedUp = `${plural(done, "day")} of showing up.`;
  const evolved = avatar.stage > 1 ? [avatar.stage === stages.length ? "Legend unlocked." : "My avatar evolved."] : [];
  if (status === "COMPLETED") return [`I completed ${name}.`, showedUp, ...evolved, "Consistency unlocked."];
  return status === "ENDED" ? [showedUp, ...evolved] : [showedUp, ...evolved, `I'm in ${name}.`];
};
