import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { checkInToHabit, pauseHabit, rescheduleHabit, resumeHabit, skipHabit } from "../api/services/habits.service";
import { toApiError } from "../api/errors";
import { formatDay } from "../utils/date";
import { queryKeys } from "./queryKeys";
import type { HabitDTO, MissReason } from "../types";

type Action =
  | { type: "check-in"; habitId: string; minimum: boolean }
  | { type: "pause" | "resume"; habitId: string }
  | { type: "skip"; habitId: string; date: string; reason?: MissReason }
  | { type: "reschedule"; habitId: string; date: string; to: string; reason?: MissReason };

const run = (action: Action): Promise<HabitDTO> => {
  switch (action.type) {
    case "check-in":
      return checkInToHabit(action.habitId, action.minimum);
    case "pause":
      return pauseHabit(action.habitId);
    case "resume":
      return resumeHabit(action.habitId);
    case "skip":
      return skipHabit(action.habitId, action.date, action.reason);
    case "reschedule":
      return rescheduleHabit(action.habitId, action.date, action.to, action.reason);
  }
};

/**
 * Everything a user can say about a planned day. Nothing is updated optimistically: the backend owns
 * streaks, XP and progress, so after each call we refetch and show what it says.
 * Each function resolves true only when the backend confirmed the change.
 */
export const useHabitActions = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: run,
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.habitData }),
        queryClient.invalidateQueries({ queryKey: queryKeys.user }),
        queryClient.invalidateQueries({ queryKey: queryKeys.squads }),
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
      ]),
  });

  const perform = async (action: Action, success: string): Promise<boolean> => {
    try {
      await mutation.mutateAsync(action);
      toast.success(success);
      return true;
    } catch (error) {
      const apiError = toApiError(error);
      if (apiError.kind === "conflict") toast("That day was already recorded. You're all caught up.");
      else toast.error(apiError.message);
      return false;
    }
  };

  return {
    checkIn: (habitId: string, minimum = false) =>
      perform(
        { type: "check-in", habitId, minimum },
        minimum ? "Small version done. You kept it going." : "Checked in. Nicely done.",
      ),
    pause: (habitId: string) => perform({ type: "pause", habitId }, "Paused. Pick it up whenever you like."),
    resume: (habitId: string) => perform({ type: "resume", habitId }, "Welcome back to it."),
    skip: (habitId: string, date: string, reason?: MissReason, message = "Noted. On to the next one.") =>
      perform({ type: "skip", habitId, date, reason }, message),
    reschedule: (habitId: string, date: string, to: string, reason?: MissReason) =>
      perform({ type: "reschedule", habitId, date, to, reason }, `Moved to ${formatDay(to)}.`),
    /** The habit with a request in flight, so only that row shows a pending state. */
    pendingId: mutation.isPending ? mutation.variables.habitId : null,
  };
};

export type HabitActions = ReturnType<typeof useHabitActions>;
