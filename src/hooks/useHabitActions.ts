import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { checkInToHabit, pauseHabit, rescheduleHabit, resumeHabit, skipHabit, undoCheckIn } from "../api/services/habits.service";
import { toApiError } from "../api/errors";
import { formatDay, todayIso } from "../utils/date";
import { celebrate, endCelebration } from "./useCelebration";
import { cancelPending, keepForLater } from "./usePendingCheckIns";
import { queryKeys } from "./queryKeys";
import type { HabitDTO, MissReason } from "../types";

type Action =
  | { type: "check-in"; habitId: string; minimum: boolean }
  | { type: "undo" | "pause" | "resume"; habitId: string }
  | { type: "skip"; habitId: string; date: string; reason?: MissReason }
  | { type: "reschedule"; habitId: string; date: string; to: string; reason?: MissReason };

const run = (action: Action): Promise<HabitDTO> => {
  switch (action.type) {
    case "check-in":
      return checkInToHabit(action.habitId, action.minimum);
    case "undo":
      return undoCheckIn(action.habitId);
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

/** Undoing goes back to what the check-in replaced, so say what that was. */
const undone = (habit: HabitDTO) => {
  if (habit.todayStatus === "MINIMUM") return "Undone. Your small version still counts.";
  if (habit.todayStatus === "SKIPPED") return "Undone. Today is marked as skipped again.";
  return "Check-in undone. You can check in again any time today.";
};

/**
 * Everything a user can say about a planned day. Nothing is updated optimistically: the backend owns
 * streaks, XP and progress, so after each call we refetch and show what it says.
 * Each function resolves to the habit as the backend saved it, or to null when it wasn't saved.
 */
export const useHabitActions = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: run,
    // The answer already has the new numbers for this habit, so show them while the rest is refetched.
    onSuccess: (habit) =>
      queryClient.setQueryData<HabitDTO[]>(queryKeys.habits, (habits) =>
        habits?.map((h) => (h.habitId === habit.habitId ? habit : h)),
      ),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.habitData }),
        queryClient.invalidateQueries({ queryKey: queryKeys.user }),
        queryClient.invalidateQueries({ queryKey: queryKeys.achievements }),
        queryClient.invalidateQueries({ queryKey: queryKeys.squads }),
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
      ]),
  });

  const perform = async (action: Action, success: string | null | ((habit: HabitDTO) => string)): Promise<HabitDTO | null> => {
    const day = todayIso(); // a slow answer can arrive after midnight
    try {
      const habit = await mutation.mutateAsync(action);
      if (success) toast.success(typeof success === "string" ? success : success(habit));
      if (action.type === "undo") endCelebration(); // it may be about the check-in that is gone now
      celebrate(habit.reward);
      return habit;
    } catch (error) {
      const apiError = toApiError(error);
      if (apiError.kind === "network" && action.type === "check-in") {
        keepForLater(action.habitId, action.minimum, day);
        toast("No connection. This check-in waits on this device and isn't saved yet.");
        return null;
      }
      if (apiError.kind === "conflict") {
        toast(action.type === "undo" ? "There was nothing left to undo." : "That day was already recorded. You're all caught up.");
      }
      else toast.error(apiError.message);
      return null;
    }
  };

  return {
    /** The habit's own row says how it went, so there is no message on top of that. */
    checkIn: (habitId: string, minimum = false) => perform({ type: "check-in", habitId, minimum }, null),
    undoCheckIn: (habitId: string) => perform({ type: "undo", habitId }, undone),
    /** Takes back a check-in that is still waiting for a connection. */
    cancelPending,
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
