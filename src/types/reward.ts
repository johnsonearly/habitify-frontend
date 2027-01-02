import type { EventNews } from "./event";

export type AchievementId =
  | "FIRST_STEP"
  | "FINDING_YOUR_RHYTHM"
  | "BACK_ON_TRACK"
  | "FULL_WEEK"
  | "SHOWING_UP"
  | "CONSISTENCY_BUILDER";

/** Mirrors dto.reward.AchievementDTO (GET /api/v1/user/achievements). */
export interface Achievement {
  /** An AchievementId, or the id of an event someone finished. */
  id: string;
  title: string;
  /** What it takes, in words. */
  condition: string;
  /** Null until it's earned. */
  earnedOn: string | null;
  /** How far along, for those that count something. */
  done: number | null;
  goal: number | null;
  /** The look of the event it was for. */
  theme?: string | null;
}

/** Mirrors dto.reward.ChallengeDTO: this week's challenge, worked out from the user's own plan. */
export interface Challenge {
  weekStart: string;
  /** The Sunday it ends on. */
  endsOn: string;
  /** Set when only one habit is involved. */
  habitTitle: string | null;
  target: number;
  planned: number;
  /** Full sessions and small versions this week. */
  done: number;
  /** Planned sessions that can still be done this week, today included. */
  remaining: number;
  completed: boolean;
}

/** Mirrors dto.reward.RewardDTO: what one check-in brought, already saved. */
export interface Reward {
  xp: number;
  /** Only when this check-in reached it. */
  newLevel: number | null;
  newLevelName: string | null;
  achievements: Achievement[];
  challengeCompleted: boolean;
  /** When the habit is part of an event right now. */
  event?: EventNews | null;
}
