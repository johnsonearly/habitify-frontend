import type { Habit } from "./habit";
import type { LeaderboardMember, SquadActivity } from "./squad";

export interface DashboardStats {

  activeHabits: number;

  checkedInToday: number;

  totalPoints: number;
}

export interface DashboardData {

  stats: DashboardStats;

  todaysHabits: Habit[];

  squadActivities: SquadActivity[];

  leaderboard: LeaderboardMember[];
}