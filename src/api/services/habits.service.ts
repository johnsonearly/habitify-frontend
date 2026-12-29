import api from "../axios";
import { ENDPOINTS } from "../endpoints";
import { unwrap } from "../unwrap";
import { todayIso } from "../../utils/date";
import { saveDay } from "../../utils/offlineDay";
import { currentUsername } from "../../utils/session";
import type {
  DashboardStats,
  HabitDTO,
  HabitPlan,
  HabitProgressDTO,
  MissReason,
  SuccessResponse,
  WeeklyReflection,
  WeeklyReview,
} from "../../types";

/** The signed-in user's active habits (an empty list is a valid answer). */
export const getActiveHabits = async (): Promise<HabitDTO[]> => {
  const username = currentUsername();
  const response = await api.get<SuccessResponse<HabitDTO[]>>(ENDPOINTS.habit.myActive);
  const habits = unwrap(response.data);
  if (currentUsername() === username) saveDay(username, todayIso(), habits);
  return habits;
};

/** Totals across all of the user's habits. */
export const getStats = async (): Promise<DashboardStats> => {
  const response = await api.get<SuccessResponse<DashboardStats>>(ENDPOINTS.habit.stats);
  return unwrap(response.data);
};

export const getHabitProgress = async (habitId: string): Promise<HabitProgressDTO> => {
  const response = await api.get<SuccessResponse<HabitProgressDTO>>(ENDPOINTS.habit.progress(habitId));
  return unwrap(response.data);
};

export const createHabit = async (plan: HabitPlan): Promise<HabitDTO> => {
  const response = await api.post<SuccessResponse<HabitDTO>>(ENDPOINTS.habit.create, plan);
  return unwrap(response.data);
};

/** Same plan, plus four stages drafted by the backend that build up to it. Slower than createHabit. */
export const createHabitWithStages = async (goal: string, plan: HabitPlan): Promise<HabitDTO> => {
  const response = await api.post<SuccessResponse<HabitDTO>>(ENDPOINTS.habit.generate, {
    rawGoalDescription: goal,
    plan,
  });
  return unwrap(response.data);
};

export const updateHabit = async (habitId: string, plan: HabitPlan): Promise<HabitDTO> => {
  const response = await api.put<SuccessResponse<HabitDTO>>(ENDPOINTS.habit.update(habitId), plan);
  return unwrap(response.data);
};

export const archiveHabit = async (habitId: string): Promise<HabitDTO> => {
  const response = await api.put<SuccessResponse<HabitDTO>>(ENDPOINTS.habit.archive(habitId));
  return unwrap(response.data);
};

export const deleteHabit = async (habitId: string): Promise<void> => {
  await api.delete(ENDPOINTS.habit.byId(habitId));
};

export const pauseHabit = async (habitId: string): Promise<HabitDTO> => {
  const response = await api.put<SuccessResponse<HabitDTO>>(ENDPOINTS.habit.pause(habitId));
  return unwrap(response.data);
};

export const resumeHabit = async (habitId: string): Promise<HabitDTO> => {
  const response = await api.put<SuccessResponse<HabitDTO>>(ENDPOINTS.habit.resume(habitId));
  return unwrap(response.data);
};

/** `week` is a Monday. Without one the backend picks the latest week worth looking back on. */
export const getWeeklyReview = async (week?: string): Promise<WeeklyReview> => {
  const response = await api.get<SuccessResponse<WeeklyReview>>(ENDPOINTS.habit.weeklyReview, { params: { week } });
  return unwrap(response.data);
};

export const saveWeeklyReview = async (reflection: WeeklyReflection): Promise<WeeklyReview> => {
  const response = await api.put<SuccessResponse<WeeklyReview>>(ENDPOINTS.habit.weeklyReview, reflection);
  return unwrap(response.data);
};

/**
 * Records today, as a full session or as the small version. Repeating either is refused with a 409, but a
 * small version can still be turned into a full one. `date` is for check-ins that waited for a connection: the
 * backend refuses it once that day is over.
 */
export const checkInToHabit = async (habitId: string, minimum = false, date?: string): Promise<HabitDTO> => {
  const response = await api.post<SuccessResponse<HabitDTO>>(ENDPOINTS.habit.checkIn, { habitId, minimum, date });
  return unwrap(response.data);
};

/** Takes back today's check-in, with its XP and streak. Refused with a 409 when there is none. */
export const undoCheckIn = async (habitId: string): Promise<HabitDTO> => {
  const response = await api.delete<SuccessResponse<HabitDTO>>(ENDPOINTS.habit.undoCheckIn(habitId));
  return unwrap(response.data);
};

/** Records that a planned day (today or in the last week) didn't happen. */
export const skipHabit = async (habitId: string, date: string, reason?: MissReason): Promise<HabitDTO> => {
  const response = await api.post<SuccessResponse<HabitDTO>>(ENDPOINTS.habit.skip(habitId), { date, reason });
  return unwrap(response.data);
};

/** Moves one session to a free day (one of the habit's rescheduleOptions). */
export const rescheduleHabit = async (
  habitId: string,
  date: string,
  to: string,
  reason?: MissReason,
): Promise<HabitDTO> => {
  const response = await api.post<SuccessResponse<HabitDTO>>(ENDPOINTS.habit.reschedule(habitId), { date, to, reason });
  return unwrap(response.data);
};
