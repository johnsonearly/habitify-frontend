import type { HabitDTO } from "./habit";
import type { LeaderboardMember, SquadActivity } from "./squad";

export interface DashboardStats {

  activeHabits: number;

  checkedInToday: number;

  totalPoints: number;
}

export interface DashboardData {

  stats: DashboardStats;

  todaysHabits: HabitDTO[];

  squadActivities: SquadActivity[];

  leaderboard: LeaderboardMember[];
}