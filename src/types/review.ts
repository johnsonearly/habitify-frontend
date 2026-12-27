import type { MissReason, ProgressCount } from "./habit";

/** Mirrors dto.habit.InsightDTO. The backend counts and words these; nothing here is guessed. */
export interface Insight {
  /** FACT: what was recorded. PATTERN: seen often enough to be worth a look, but it may be chance. */
  kind: "FACT" | "PATTERN";
  text: string;
  suggestion: string | null;
  habitId: string;
  /** Section of the edit page the suggestion is about. */
  planField: "duration" | "time" | "cue" | null;
}

export type SquadFeeling = "SUPPORTIVE" | "NEUTRAL" | "PRESSURE";
export type AdjustmentKind = "MOVED" | "PAUSED" | "DAYS_CHANGED" | "PLAN_CHANGED";

/** Mirrors dto.habit.WeeklyReviewDTO (GET and PUT /api/v1/habit/weekly-review). */
export interface WeeklyReview {
  weekStart: string;
  weekEnd: string;
  total: ProgressCount;
  habits: { habitId: string; title: string; progress: ProgressCount }[];
  mostConsistent: string | null;
  reasons: { reason: MissReason; count: number }[];
  adjustments: { habitId: string; title: string; kind: AdjustmentKind }[];
  insights: Insight[];
  suggestedFocus: string | null;
  completed: boolean;
  focus: string | null;
  squadFeeling: SquadFeeling | null;
  inSquad: boolean;
}

export interface WeeklyReflection {
  weekStart: string;
  focus: string;
  squadFeeling: SquadFeeling | null;
}
