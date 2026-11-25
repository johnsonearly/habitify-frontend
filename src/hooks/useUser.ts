import { useQuery } from "@tanstack/react-query";

import { getUserProfile } from "../api/services/user.service";
import { toApiError } from "../api/errors";
import { queryKeys } from "./queryKeys";

export const useUser = () => {
  const query = useQuery({ queryKey: queryKeys.user, queryFn: getUserProfile });
  return {
    user: query.data ?? null,
    isLoading: query.isPending,
    error: query.error ? toApiError(query.error) : null,
    refetch: query.refetch,
  };
};
