import api from "../axios";
import { ApiError } from "../errors";
import { ENDPOINTS } from "../endpoints";
import { unwrap } from "../unwrap";
import type { HabitDTO, SuccessResponse } from "../../types";

/** GET /api/v1/habit/my-active-habit: the signed-in user's habits (an empty list is a valid answer). */
export const getActiveHabits = async (): Promise<HabitDTO[]> => {
  const response = await api.get<SuccessResponse<HabitDTO[]>>(ENDPOINTS.habit.myActive);
  return unwrap(response.data);
};

export type CheckInResult = "checked-in" | "already-done";

/**
 * POST /api/v1/habit/check-in
 * The backend wants the UUID itself as the JSON body ("123e4567-..."), not { habitId }, and answers with a
 * plain string rather than SuccessResponse, so it is classified here from its text.
 */
export const checkInToHabit = async (habitId: string): Promise<CheckInResult> => {
  if (!habitId) throw new ApiError("unknown"); // backend didn't send the habit id (see API guide)

  const response = await api.post<string>(ENDPOINTS.habit.checkIn, JSON.stringify(habitId), {
    headers: { "Content-Type": "application/json" },
    transformResponse: (raw: string) => raw, // plain text, not JSON
  });

  const message = String(response.data);
  if (message.startsWith("You have already completed")) return "already-done";
  if (message.startsWith("Check-in successful")) return "checked-in";
  throw new ApiError("server"); // unexpected text: don't claim success
};
