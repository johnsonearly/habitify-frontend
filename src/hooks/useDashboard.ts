import { useCallback, useEffect, useState } from "react";

import type {
  DashboardStats,
  Habit,
  LeaderboardMember,
  SquadActivity,
  User,
} from "../types";

export const useDashboard = () => {
  const [user, setUser] = useState<User | null>(null);

  const [habits, setHabits] = useState<Habit[]>([]);

  const [leaderboard, setLeaderboard] = useState<LeaderboardMember[]>([]);

  const [activities, setActivities] = useState<SquadActivity[]>([]);

  const [stats, setStats] = useState<DashboardStats>({
    activeHabits: 0,
    checkedInToday: 0,
    totalPoints: 0,
  });

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = () => {
    setUser({
      id: "1",
      name: "Johnson",
      email: "john@example.com",
      totalPoints: 340,
      totalHabits: 5,
      streak: 14,
      createdAt: "",
      updatedAt: "",
    });

    setHabits([
      {
        id: "1",
        title: "Morning Run",
        category:"Learning",
        phase: "Phase 1",
        target: "7",
        currentDay: 2,
        totalDays: 7,
        streak: 12,
        completedToday: false
      
      },
       {
        id: "2",
        title: "Morning Run",
        category:"Learning",
        phase: "Phase 1",
        target: "7",
        currentDay: 2,
        totalDays: 7,
        streak: 12,
        completedToday: false
      
      },
    {
        id: "4",
        title: "Morning Run",
        category:"Learning",
        phase: "Phase 1",
        target: "7",
        currentDay: 2,
        totalDays: 7,
        streak: 12,
        completedToday: false
      
      },
      {
        id: "5",
        title: "Morning Run",
        category:"Learning",
        phase: "Phase 1",
        target: "7",
        currentDay: 2,
        totalDays: 7,
        streak: 12,
        completedToday: false
      
      },
    ]);

    setLeaderboard([
      {
        id: "1",
        name: "Johnson",
        points: 340,
        rank: 1,
        streak:10,
        initials:"A.J"
        
      },
      {
        id: "2",
        name: "Sarah",
        points: 290,
        rank: 2,
        streak:10,
        initials:"A.J"
      },
      {
        id: "3",
        name: "David",
        points: 240,
        rank: 3,
        streak: 10,
        initials:"B.E"
      },
      {
        id: "4",
        name: "James",
        points: 180,
        rank: 4,
        streak:15,
        initials:"O.P"
      },
    ]);

    setActivities([
      {
        id: "1",
        memberName: "Sarah",
        action: "completed Morning Run",
        createdAt: "5 mins ago",
      },
      {
        id: "2",
        memberName: "David",
        action: "checked in Reading Habit",
        createdAt: "20 mins ago",
      },
      {
        id: "3",
        memberName: "James",
        action: "earned 30 points",
        createdAt: "1 hour ago",
      },
      {
        id: "4",
        memberName: "Peter",
        action: "joined the squad",
        createdAt: "2 hours ago",
      },
    ]);

    setStats({
      activeHabits: 4,
      checkedInToday: 1,
      totalPoints: 340,
    });
  };

  const checkInHabit = useCallback((habitId: string) => {
    setHabits((prev) =>
      prev.map((habit) =>
        habit.id === habitId
          ? { ...habit, completedToday: true, streak: habit.streak + 1 }
          : habit
      )
    );

    setStats((prev) => ({
      ...prev,
      checkedInToday: prev.checkedInToday + 1,
      totalPoints: prev.totalPoints + 10,
    }));
  }, []);

  return {
    user,
    habits,
    leaderboard,
    activities,
    stats,
    checkInHabit,
  };
};