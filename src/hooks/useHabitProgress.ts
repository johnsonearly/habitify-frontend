import { useQuery } from "@tanstack/react-query";

import { getHabitProgress } from "../api/services/habits.service";
import { queryError } from "../api/errors";
import { queryKeys } from "./queryKeys";

export const useHabitProgress = (habitId: string) => {
  const query = useQuery({ queryKey: queryKeys.progress(habitId), queryFn: () => getHabitProgress(habitId) });
  return {
    progress: query.data ?? null,
    isLoading: query.isPending,
    error: queryError(query),
    refetch: query.refetch,
  };
};
