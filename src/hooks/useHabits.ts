import { useQuery } from "@tanstack/react-query";

import { getActiveHabits } from "../api/services/habits.service";
import { toApiError } from "../api/errors";
import { queryKeys } from "./queryKeys";

export const useHabits = () => {
  const query = useQuery({ queryKey: queryKeys.habits, queryFn: getActiveHabits });
  return {
    habits: query.data ?? [],
    isLoading: query.isPending,
    error: query.error ? toApiError(query.error) : null,
    refetch: query.refetch,
  };
};
