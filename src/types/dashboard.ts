import type { HabitWeek, ProgressCount } from "./habit";
import type { Insight } from "./review";

/** Mirrors dto.dashboard.DashboardStatsDTO (GET /api/v1/habit/stats). */
export interface DashboardStats {
  activeHabits: number;
  plannedToday: number;
  checkedInToday: number;
  totalPoints: number;
  last7Days: ProgressCount;
  previous7Days: ProgressCount;
  weeks: HabitWeek[];
  /** The most useful observation right now, or null when there isn't enough to go on. */
  insight: Insight | null;
  /** What the user chose to focus on this week. */
  focus: string | null;
  /** Monday of a week that's ready to look back on. */
  reviewWeek: string | null;
}
