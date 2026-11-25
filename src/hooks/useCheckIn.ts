import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { checkInToHabit } from "../api/services/habits.service";
import { toApiError } from "../api/errors";
import { queryKeys } from "./queryKeys";

/**
 * Check in to a habit. Nothing is updated optimistically: the backend owns streaks, XP and points,
 * so after the call we refetch the habit list and the user profile and show what it says.
 */
export const useCheckIn = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: checkInToHabit,
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.habits }),
        queryClient.invalidateQueries({ queryKey: queryKeys.user }),
      ]),
  });

  /** Resolves true only for a real new check-in (used to trigger the celebration animation). */
  const checkIn = async (habitId: string): Promise<boolean> => {
    try {
      const result = await mutation.mutateAsync(habitId);
      if (result === "already-done") {
        toast("You've already done this one today. Nice and steady.");
        return false;
      }
      toast.success("Checked in. Nicely done.");
      return true;
    } catch (error) {
      toast.error(toApiError(error).message);
      return false;
    }
  };

  return {
    checkIn,
    /** The habit currently being checked in, so only that row shows a pending state. */
    checkingInId: mutation.isPending ? (mutation.variables ?? null) : null,
  };
};
