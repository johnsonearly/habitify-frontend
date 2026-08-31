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

export interface Habit {
  id: string;
  title: string;
  category: string;        // Learning
  phase: number;           // Phase 1
  target: string;          // 5 pages/day
  currentDay: number;      // 14
  totalDays: number;       // 90
  streak: number;
  completedToday: boolean;
  
}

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

export interface HabitDTO {
  description: string;
  title: string;
  phase: string;
  target: string;
  streak: number;
  groupId: string;
  completedToday: boolean;
  totalDays: number;
  milestoneTitle: string;
  milestones: Milestone[];
}

export interface SuccessResponse<T> {
  statusCode: number;
  message: string;
  data: T;
}

export interface GoalProfileDTO {
  goal: string;
}