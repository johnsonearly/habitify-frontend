import { useMemo, useState } from "react";

import { useCheckIn } from "./useCheckIn";
import { useHabits } from "./useHabits";
import { useUser } from "./useUser";
import type { DashboardStats, LeaderboardMember, SquadActivity } from "../types";

// TODO(squad): leaderboard and squad activity are still placeholder data until the Squad endpoints exist.
const PLACEHOLDER_LEADERBOARD: LeaderboardMember[] = [
  { id: "1", name: "Johnson", points: 340, rank: 1, streak: 10, initials: "A.J" },
  { id: "2", name: "Sarah", points: 290, rank: 2, streak: 10, initials: "A.J" },
  { id: "3", name: "David", points: 240, rank: 3, streak: 10, initials: "B.E" },
  { id: "4", name: "James", points: 180, rank: 4, streak: 15, initials: "O.P" },
];

const PLACEHOLDER_ACTIVITIES: SquadActivity[] = [
  { id: "1", memberName: "Sarah", action: "completed Morning Run", createdAt: "5 mins ago" },
  { id: "2", memberName: "David", action: "checked in Reading Habit", createdAt: "20 mins ago" },
  { id: "3", memberName: "James", action: "earned 30 points", createdAt: "1 hour ago" },
  { id: "4", memberName: "Peter", action: "joined the squad", createdAt: "2 hours ago" },
];

/** Everything the dashboard pages need. Real data comes from the backend hooks; nothing here talks to Axios. */
export const useDashboard = () => {
  const user = useUser();
  const habits = useHabits();
  const { checkIn, checkingInId } = useCheckIn();
  const [leaderboard] = useState(PLACEHOLDER_LEADERBOARD);
  const [activities] = useState(PLACEHOLDER_ACTIVITIES);

  const stats: DashboardStats = useMemo(
    () => ({
      activeHabits: habits.habits.length,
      checkedInToday: habits.habits.filter((habit) => habit.completedToday).length,
      totalPoints: user.user?.totalPoints ?? 0,
    }),
    [habits.habits, user.user],
  );

  return {
    user: user.user,
    userError: user.error,
    habits: habits.habits,
    habitsLoading: habits.isLoading,
    habitsError: habits.error,
    refetchHabits: habits.refetch,
    stats,
    leaderboard,
    activities,
    checkIn,
    checkingInId,
  };
};
