import { useCallback, useEffect, useState } from "react";

import type {
  DashboardStats,
  Habit
} from "../types";
export const useHabit= () => {
    const [habits, setHabits] = useState<Habit[]>([]);
    const [stats, setStats] = useState<DashboardStats>({
    activeHabits: 0,
    checkedInToday: 0,
    totalPoints: 0,
  });

   useEffect(() => {
    loadHabit();
  }, []);

  const loadHabit = () => {
   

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
      
      
    ])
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
    habits,
    stats,
    checkInHabit,
  };


};