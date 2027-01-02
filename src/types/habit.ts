import type { Reward } from "./reward";

export type DayOfWeek = "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY";
export type PreferredTime = "MORNING" | "AFTERNOON" | "EVENING";
/** MINIMUM is the small version. It is never counted as a full session. */
export type CheckInStatus = "COMPLETED" | "MINIMUM" | "SKIPPED" | "RESCHEDULED";
export type MissReason =
  | "FORGOT"
  | "NO_TIME"
  | "TIRED"
  | "TOO_DIFFICULT"
  | "SCHEDULE_CHANGED"
  | "UNEXPECTED"
  | "NO_LONGER_WANT"
  | "NOT_MOTIVATED" // no longer offered; older answers still use it
  | "OTHER";
/** NOT_STARTED and STOPPED are outside the habit's life. REST is a day within it with nothing planned. */
export type DayState = CheckInStatus | "NOT_STARTED" | "STOPPED" | "REST" | "PAUSED" | "UPCOMING" | "NO_RECORD";
export type HabitCategory =
  | "HEALTH_FITNESS"
  | "MENTAL_WELLNESS"
  | "LEARNING_EDUCATION"
  | "CREATIVITY"
  | "PRODUCTIVITY"
  | "FINANCE"
  | "RELATIONSHIPS"
  | "SPIRITUALITY"
  | "NUTRITION"
  | "LIFESTYLE"
  | "ADDICTION_AND_RECOVERY"
  | "GENERAL";

/** What someone wants to get better at. Asked before the first habit, never sent to the backend. */
export type HabitFocus = "fitness" | "studying" | "reading" | "skill" | "wellness" | "productivity" | "other";

/** Mirrors dto.habit.HabitPlanRequest (create and update). Only title and scheduledDays are required. */
export interface HabitPlan {
  title: string;
  /** 0 when the habit has no duration. */
  targetMinutes: number;
  scheduledDays: DayOfWeek[];
  preferredTime: PreferredTime | null;
  /** Completes "After I ...", e.g. "finish breakfast", or "After ...", e.g. "breakfast". See describeCue. */
  cue: string;
  location: string;
  /** The small version for difficult days. */
  minimumAction: string;
  /** What to do when the plan itself doesn't fit. */
  backupPlan: string;
  /** What the user hopes to get out of it. */
  description: string;
  /** "HH:mm". When set, the backend works out preferredTime from it. */
  plannedAt: string | null;
  /** 0 is at the time itself. Null means no reminder; needs plannedAt. */
  reminderMinutesBefore: number | null;
  category: HabitCategory | null;
  /** Read on creation only, like `sharing`. */
  joinSquad: boolean;
  sharing: Sharing;
}

/** Mirrors dto.squad.SharingRequest: what a squad may see. All off unless the user turns it on. */
export interface Sharing {
  shareTitle: boolean;
  shareProgress: boolean;
  shareMilestones: boolean;
}

export interface Milestone {
  title: string;
  description: string;
  phase: number;
}

/** Mirrors dto.habit.ProgressCountDTO. Whatever is left of planned has no record. */
export interface ProgressCount {
  planned: number;
  /** Full sessions only. */
  completed: number;
  /** Small versions. Shown next to completed, never added to it. */
  minimum: number;
  skipped: number;
  /** Moved to another day, so not part of planned. */
  rescheduled: number;
}

/** Mirrors dto.habit.DayDTO. Dates are "YYYY-MM-DD" in the user's own time zone. */
export interface HabitDay {
  date: string;
  state: DayState;
}

/** Mirrors dto.habit.WeekDTO. */
export interface HabitWeek {
  weekStart: string;
  progress: ProgressCount;
}

/** Mirrors com.johnson.habit.dto.HabitDTO. */
export interface HabitDTO {
  habitId: string;
  title: string;
  description: string | null;
  category: HabitCategory | null;
  /** 0-based stage index, sent as text. */
  phase: string;
  target: string;
  streak: number;
  longestStreak: number;
  completedToday: boolean;
  totalDays: number;
  /** Null when the habit isn't in a squad. */
  groupId: string | null;
  milestoneTitle: string | null;
  /** The current stage's daily amount, e.g. "10 minutes". Null for habits without stages. */
  milestoneTarget: string | null;
  milestones: Milestone[];

  targetMinutes: number;
  scheduledDays: DayOfWeek[];
  preferredTime: PreferredTime | null;
  cue: string | null;
  location: string | null;
  minimumAction: string | null;
  backupPlan: string | null;
  plannedAt: string | null;
  reminderMinutesBefore: number | null;
  startDate: string;

  plannedToday: boolean;
  todayStatus: CheckInStatus | null;
  paused: boolean;
  /** Next planned day with nothing recorded; today counts. */
  nextDate: string | null;
  /** Latest planned day, within a week, that passed without a record. */
  missedDate: string | null;
  /** Free days in the coming week that a session can move to. */
  rescheduleOptions: string[];
  lastSevenDays: HabitDay[];
  last7Days: ProgressCount;
  last30Days: ProgressCount;

  /** Only in the answer to a check-in: what it brought. */
  reward?: Reward | null;
}

/** Mirrors dto.habit.HabitProgressDTO (GET /api/v1/habit/{id}/progress). */
export interface HabitProgressDTO {
  habit: HabitDTO;
  /** Five full weeks, Monday to Sunday, ending with the current one. */
  days: HabitDay[];
  weeks: HabitWeek[];
  last30Days: ProgressCount;
  allTime: ProgressCount;
}
