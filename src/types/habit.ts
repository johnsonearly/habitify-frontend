export const HABIT_STATUS = {
  ACTIVE: "ACTIVE",
  PAUSED: "PAUSED",
  COMPLETED: "COMPLETED",
} as const;

export type HabitStatus =
  (typeof HABIT_STATUS)[keyof typeof HABIT_STATUS];

export const HABIT_FREQUENCY = {
  DAILY: "DAILY",
  WEEKLY: "WEEKLY",
  MONTHLY: "MONTHLY",
} as const;

export type HabitFrequency =
  (typeof HABIT_FREQUENCY)[keyof typeof HABIT_FREQUENCY];

export interface CreateHabitRequest {
  title: string;
  description: string;
  frequency: HabitFrequency;
}

export interface UpdateHabitRequest {
  title: string;
  description: string;
  frequency: HabitFrequency;
  status: HabitStatus;
}

export interface Milestone {
  title: string;
  description: string;
  phase: number;
}

/** Mirrors com.johnson.habit.dto.HabitDTO (GET /api/v1/habit/my-active-habit). */
export interface HabitDTO {
  /**
   * NOT returned by the backend yet: HabitDTO has no id field, but check-in needs the habit UUID.
   * Backend must add it (see docs/API_INTEGRATION_GUIDE.md, "Backend changes needed").
   */
  habitId: string;
  /** Backend does not populate this yet (parseHabit never sets it), so it can be null. */
  title: string | null;
  description: string | null;
  /** Current phase number, sent as a string (e.g. "0"). */
  phase: string;
  /** Target days, sent as a string. */
  target: string;
  /** Current streak. */
  streak: number;
  completedToday: boolean;
  /** Backend default is 90 (not derived from the habit). */
  totalDays: number;
  groupId: string | null;
  milestoneTitle: string | null;
  milestones: Milestone[] | null;
}

export interface GoalProfileDTO {
  goal: string;
}