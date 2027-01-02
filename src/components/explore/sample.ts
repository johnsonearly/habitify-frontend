import { EVERY_DAY } from "../../utils/plan";
import { addDays, todayIso } from "../../utils/date";
import type { DayState, HabitDTO, ProgressCount, Reward } from "../../types";

// Made-up habits for the "look around" page. They only ever live in that page's memory.

const count = (completed: number, planned: number, minimum = 0): ProgressCount => ({
  planned,
  completed,
  minimum,
  skipped: 0,
  rescheduled: 0,
});

const lastWeek = (states: DayState[]) => states.map((state, i) => ({ date: addDays(todayIso(), i - 6), state }));

const habit = (changes: Partial<HabitDTO> & Pick<HabitDTO, "habitId" | "title">): HabitDTO => ({
  description: null,
  category: null,
  phase: "0",
  target: "0",
  streak: 0,
  longestStreak: 0,
  completedToday: false,
  totalDays: 0,
  groupId: null,
  milestoneTitle: null,
  milestoneTarget: null,
  milestones: [],
  targetMinutes: 0,
  scheduledDays: EVERY_DAY,
  preferredTime: null,
  cue: null,
  location: null,
  minimumAction: null,
  backupPlan: null,
  plannedAt: null,
  reminderMinutesBefore: null,
  startDate: addDays(todayIso(), -20),
  plannedToday: true,
  todayStatus: null,
  paused: false,
  nextDate: todayIso(),
  missedDate: null,
  rescheduleOptions: [],
  lastSevenDays: [],
  last7Days: count(0, 0),
  last30Days: count(0, 0),
  ...changes,
});

export const sampleHabits = (): HabitDTO[] => [
  habit({
    habitId: "sample-read",
    title: "Read",
    cue: "breakfast",
    targetMinutes: 20,
    minimumAction: "read one page",
    lastSevenDays: lastWeek(["COMPLETED", "COMPLETED", "NO_RECORD", "COMPLETED", "MINIMUM", "COMPLETED", "UPCOMING"]),
  }),
  habit({
    habitId: "sample-walk",
    title: "Go for a walk",
    cue: "finish work",
    targetMinutes: 15,
    minimumAction: "walk around the block",
    lastSevenDays: lastWeek(["COMPLETED", "NO_RECORD", "COMPLETED", "COMPLETED", "COMPLETED", "NO_RECORD", "UPCOMING"]),
  }),
];

/** Counted from the sample days, so tapping a circle moves the number like it does in the real app. */
export const sampleCount = (habits: HabitDTO[]): ProgressCount => {
  const states = habits.flatMap((h) => h.lastSevenDays.map((day) => day.state)).filter((state) => state !== "UPCOMING");
  return count(
    states.filter((state) => state === "COMPLETED").length,
    states.length,
    states.filter((state) => state === "MINIMUM").length,
  );
};

export const recordSample = (habits: HabitDTO[], habitId: string, status: "COMPLETED" | "MINIMUM" | "SKIPPED" | null) =>
  habits.map((h) =>
    h.habitId === habitId
      ? {
          ...h,
          completedToday: status === "COMPLETED",
          todayStatus: status,
          lastSevenDays: h.lastSevenDays.map((day, i) => (i === 6 ? { ...day, state: status ?? ("UPCOMING" as const) } : day)),
        }
      : h,
  );

/** Looks like a real answer, for an account that doesn't exist. */
export const sampleReward = (before: HabitDTO, status: string | null): Reward => ({
  xp: status === "MINIMUM" || before.todayStatus === "MINIMUM" ? 5 : 10,
  newLevel: null,
  newLevelName: null,
  achievements: [],
  challengeCompleted: false,
});
