import api from "../api";
import type { Habit } from "../../types/habit";

export const getTodaysHabits = async (): Promise<Habit[]> => {
  const response = await api.get<Habit[]>("/habits/today");
  return response.data;
};

export const checkInHabit = async (habitId: string) => {
  const response = await api.post(`/habits/${habitId}/check-in`);
  return response.data;
};