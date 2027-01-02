import { useQuery } from "@tanstack/react-query";

import { getSignInProviders, getUserProfile } from "../api/services/user.service";
import { queryError } from "../api/errors";
import { queryKeys } from "./queryKeys";

/** `enabled` is off where visitors can be, too. */
export const useUser = (enabled = true) => {
  const query = useQuery({ queryKey: queryKeys.user, queryFn: getUserProfile, enabled });
  return {
    user: query.data ?? null,
    isLoading: query.isPending,
    error: queryError(query),
    refetch: query.refetch,
  };
};

/** Until the answer is in, and if it never comes, no extra buttons are shown. */
export const useSignInProviders = () => {
  const query = useQuery({ queryKey: queryKeys.signInProviders, queryFn: getSignInProviders, staleTime: Infinity });
  return { google: query.data?.google ?? false };
};
