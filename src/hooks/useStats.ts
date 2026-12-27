import { useQuery } from "@tanstack/react-query";

import { getStats } from "../api/services/habits.service";
import { toApiError } from "../api/errors";
import { queryKeys } from "./queryKeys";

export const useStats = () => {
  const query = useQuery({ queryKey: queryKeys.stats, queryFn: getStats });
  return {
    stats: query.data ?? null,
    isLoading: query.isPending,
    error: query.error ? toApiError(query.error) : null,
    refetch: query.refetch,
  };
};
