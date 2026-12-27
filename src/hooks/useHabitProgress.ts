import { useQuery } from "@tanstack/react-query";

import { getHabitProgress } from "../api/services/habits.service";
import { toApiError } from "../api/errors";
import { queryKeys } from "./queryKeys";

export const useHabitProgress = (habitId: string) => {
  const query = useQuery({ queryKey: queryKeys.progress(habitId), queryFn: () => getHabitProgress(habitId) });
  return {
    progress: query.data ?? null,
    isLoading: query.isPending,
    error: query.error ? toApiError(query.error) : null,
    refetch: query.refetch,
  };
};
