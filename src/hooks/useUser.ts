import { useQuery } from "@tanstack/react-query";

import { getSignInProviders, getUserProfile } from "../api/services/user.service";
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

/** Until the answer is in, and if it never comes, no extra buttons are shown. */
export const useSignInProviders = () => {
  const query = useQuery({ queryKey: queryKeys.signInProviders, queryFn: getSignInProviders, staleTime: Infinity });
  return { google: query.data?.google ?? false };
};
