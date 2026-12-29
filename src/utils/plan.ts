import type { DayOfWeek, HabitDTO, HabitPlan, MissReason, PreferredTime, Sharing } from "../types";

import { formatClock } from "./date.ts";

// Turns the parts of a plan into sentences. Display only: nothing here decides what is due or done.

export const WEEK: { value: DayOfWeek; short: string; label: string }[] = [
  { value: "MONDAY", short: "M", label: "Monday" },
  { value: "TUESDAY", short: "T", label: "Tuesday" },
  { value: "WEDNESDAY", short: "W", label: "Wednesday" },
  { value: "THURSDAY", short: "T", label: "Thursday" },
  { value: "FRIDAY", short: "F", label: "Friday" },
  { value: "SATURDAY", short: "S", label: "Saturday" },
  { value: "SUNDAY", short: "S", label: "Sunday" },
];

export const EVERY_DAY = WEEK.map((d) => d.value);
export const WEEKDAYS = EVERY_DAY.slice(0, 5);
export const WEEKEND = EVERY_DAY.slice(5);

const sameDays = (a: DayOfWeek[], b: DayOfWeek[]) => a.length === b.length && b.every((d) => a.includes(d));

/** "Every day", "Weekdays", "Mondays" or "Mon, Wed, Fri" */
export const describeDays = (days: DayOfWeek[]): string => {
  if (sameDays(days, EVERY_DAY)) return "Every day";
  if (sameDays(days, WEEKDAYS)) return "Weekdays";
  if (sameDays(days, WEEKEND)) return "Weekends";
  const chosen = WEEK.filter((d) => days.includes(d.value));
  return chosen.length === 1 ? `${chosen[0].label}s` : chosen.map((d) => d.label.slice(0, 3)).join(", ");
};

export const TIME_LABELS: Record<PreferredTime, string> = {
  MORNING: "In the morning",
  AFTERNOON: "In the afternoon",
  EVENING: "In the evening",
};

/** "Every day in the morning" or "Weekdays at 7 PM" */
export const describeSchedule = (habit: Pick<HabitPlan, "scheduledDays" | "preferredTime" | "plannedAt">): string =>
  [
    describeDays(habit.scheduledDays),
    habit.plannedAt
      ? `at ${formatClock(habit.plannedAt)}`
      : habit.preferredTime && TIME_LABELS[habit.preferredTime].toLowerCase(),
  ]
    .filter(Boolean)
    .join(" ");

/** "Reminder at the time" / "Reminder 10 minutes before", or null without one. */
export const describeReminder = ({ plannedAt, reminderMinutesBefore }: Pick<HabitPlan, "plannedAt" | "reminderMinutesBefore">) => {
  if (!plannedAt || reminderMinutesBefore === null) return null;
  return reminderMinutesBefore === 0 ? "Reminder at the time" : `Reminder ${reminderMinutesBefore} minutes before`;
};

/** Lowercases the first letter unless the word looks like an acronym ("DIY"). */
export const midSentence = (text: string) => (/^[A-Z][A-Z]/.test(text) ? text : text.charAt(0).toLowerCase() + text.slice(1));

const PLACE_PREPOSITION = /^(at|in|on|by|near|outside|inside|around|wherever|anywhere)\b/i;

/** "desk" -> "at desk"; "at my desk" stays as it is. */
export const describePlace = (location: string): string => {
  const place = midSentence(location.trim());
  return PLACE_PREPOSITION.test(place) ? place : `at ${place}`;
};

/** People often type the "After I" that is already printed next to the field. */
export const cleanCue = (cue: string): string =>
  cue.trim().replace(/^((after|when|once)\s+)?(i\s+)?/i, "").replace(/[.,]+$/, "");

// "breakfast", "my last class", "getting home": these follow "After", not "After I".
const EVENT = /^(breakfast|brunch|lunch|dinner|supper|tea|coffee|work|school|class|church|prayers?|practice|training)$/i;
const MY_EVENT = /^(my|our|the|a|an)\s/i;
const DOING = /^(?!(bring|sing|ring|swing|string|fling)\b)[a-z]+ing\b/i;

/** The words that go before a cue: "After I" finish breakfast, but "After" breakfast. */
export const cuePrefix = (cue: string): "After" | "After I" => {
  const text = cleanCue(cue);
  return EVENT.test(text) || MY_EVENT.test(text) || DOING.test(text) ? "After" : "After I";
};

/** "After I finish breakfast" or "After breakfast" */
export const describeCue = (cue: string): string => `${cuePrefix(cue)} ${midSentence(cleanCue(cue))}`;

type PlanParts = Pick<HabitPlan, "title" | "targetMinutes"> & { cue: string | null; location: string | null };

/** "read for 20 minutes at home" */
export const describeAction = ({ title, targetMinutes, location }: PlanParts): string =>
  [
    midSentence(title.trim()),
    targetMinutes > 0 && `for ${targetMinutes} ${targetMinutes === 1 ? "minute" : "minutes"}`,
    location?.trim() && describePlace(location),
  ]
    .filter(Boolean)
    .join(" ");

/** "After I finish breakfast, I'll read for 20 minutes at home." */
export const describePlan = (plan: PlanParts): string => {
  return plan.cue && cleanCue(plan.cue) ? `${describeCue(plan.cue)}, I'll ${describeAction(plan)}.` : `I'll ${describeAction(plan)}.`;
};

export const REASON_LABELS: Record<MissReason, string> = {
  FORGOT: "I forgot",
  NO_TIME: "I didn't have enough time",
  TIRED: "I was tired",
  TOO_DIFFICULT: "It felt too difficult",
  SCHEDULE_CHANGED: "My schedule changed",
  UNEXPECTED: "Something unexpected happened",
  NO_LONGER_WANT: "I no longer want to do this",
  NOT_MOTIVATED: "I wasn't feeling it",
  OTHER: "Something else",
};

export const NOTHING_SHARED: Sharing = { shareTitle: false, shareProgress: false, shareMilestones: false };

export const EMPTY_PLAN: HabitPlan = {
  title: "",
  targetMinutes: 0,
  scheduledDays: EVERY_DAY,
  preferredTime: null,
  cue: "",
  location: "",
  minimumAction: "",
  backupPlan: "",
  description: "",
  plannedAt: null,
  reminderMinutesBefore: null,
  category: null,
  joinSquad: false,
  sharing: NOTHING_SHARED,
};

export const planFromHabit = (habit: HabitDTO): HabitPlan => ({
  title: habit.title,
  targetMinutes: habit.targetMinutes,
  scheduledDays: habit.scheduledDays,
  preferredTime: habit.preferredTime,
  cue: habit.cue ?? "",
  location: habit.location ?? "",
  minimumAction: habit.minimumAction ?? "",
  backupPlan: habit.backupPlan ?? "",
  description: habit.description ?? "",
  plannedAt: habit.plannedAt,
  reminderMinutesBefore: habit.reminderMinutesBefore,
  category: habit.category,
  joinSquad: false,
  sharing: NOTHING_SHARED,
});

/** Trims everything and pulls a duration typed into the title ("Read for 20 minutes") into its own field. */
export const tidyPlan = (plan: HabitPlan): HabitPlan => {
  let title = plan.title.trim().replace(/[.]+$/, "");
  let targetMinutes = plan.targetMinutes;
  const typed = title.match(/^(.+?)\s+(?:for\s+)?(\d{1,3})\s*(?:min|mins|minutes?)$/i);
  if (typed) {
    title = typed[1];
    targetMinutes = Number(typed[2]);
  }
  return {
    ...plan,
    title,
    targetMinutes,
    cue: cleanCue(plan.cue),
    location: plan.location.trim(),
    minimumAction: plan.minimumAction.trim(),
    backupPlan: plan.backupPlan.trim(),
    description: plan.description.trim(),
  };
};
