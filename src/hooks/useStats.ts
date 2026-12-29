import { useQuery } from "@tanstack/react-query";

import { getStats } from "../api/services/habits.service";
import { queryError } from "../api/errors";
import { queryKeys } from "./queryKeys";

export const useStats = () => {
  const query = useQuery({ queryKey: queryKeys.stats, queryFn: getStats });
  return {
    stats: query.data ?? null,
    isLoading: query.isPending,
    error: queryError(query),
    refetch: query.refetch,
  };
};
