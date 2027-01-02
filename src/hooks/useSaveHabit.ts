import { useMutation, useQueryClient } from "@tanstack/react-query";

import { archiveHabit, createHabit, createHabitWithStages, deleteHabit, updateHabit } from "../api/services/habits.service";
import { toApiError } from "../api/errors";
import { describePlan } from "../utils/plan";
import { queryKeys } from "./queryKeys";
import type { HabitPlan } from "../types";

const useRefresh = () => {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.habitData }),
      queryClient.invalidateQueries({ queryKey: queryKeys.squads }),
    ]);
};

export const useCreateHabit = () => {
  const refresh = useRefresh();
  const mutation = useMutation({
    mutationFn: ({ plan, withStages }: { plan: HabitPlan; withStages: boolean }) =>
      withStages ? createHabitWithStages(describePlan(plan), plan) : createHabit(plan),
    onSuccess: refresh,
  });
  return {
    create: mutation.mutateAsync,
    isSaving: mutation.isPending,
    error: mutation.error ? toApiError(mutation.error) : null,
    clearError: mutation.reset,
  };
};

export const useUpdateHabit = (habitId: string) => {
  const refresh = useRefresh();
  const mutation = useMutation({ mutationFn: (plan: HabitPlan) => updateHabit(habitId, plan), onSuccess: refresh });
  return {
    update: mutation.mutateAsync,
    isSaving: mutation.isPending,
    error: mutation.error ? toApiError(mutation.error) : null,
  };
};

export const useArchiveHabit = (habitId: string) => {
  const refresh = useRefresh();
  const mutation = useMutation({ mutationFn: () => archiveHabit(habitId), onSuccess: refresh });
  return { archive: mutation.mutateAsync, isSaving: mutation.isPending };
};

export const useDeleteHabit = (habitId: string) => {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => deleteHabit(habitId),
    onSuccess: () => {
      // Its own page would only get a 404 now, so refresh everything except that.
      queryClient.removeQueries({ queryKey: queryKeys.progress(habitId), type: "inactive" });
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.habits }),
        queryClient.invalidateQueries({ queryKey: queryKeys.stats }),
        queryClient.invalidateQueries({ queryKey: queryKeys.events }),
        queryClient.invalidateQueries({ queryKey: ["habits", "review"] }),
        queryClient.invalidateQueries({ queryKey: queryKeys.squads }),
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
      ]);
    },
  });
  return { remove: mutation.mutateAsync, isDeleting: mutation.isPending };
};
