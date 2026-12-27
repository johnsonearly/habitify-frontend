import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { getMySquads } from "../api/services/squads.service";
import { toApiError } from "../api/errors";
import { queryKeys } from "./queryKeys";
import type { Squad } from "../types";

export const useSquads = () => {
  const query = useQuery({ queryKey: queryKeys.squads, queryFn: getMySquads });
  return {
    squads: query.data ?? [],
    isLoading: query.isPending,
    error: query.error ? toApiError(query.error) : null,
    refetch: query.refetch,
  };
};

/** Changes to squads. Each answers with the new list of squads, so we can show it straight away. */
export const useSquadActions = () => {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (change: () => Promise<Squad[]>) => change(),
    onSuccess: (squads) => {
      queryClient.setQueryData(queryKeys.squads, squads);
      return queryClient.invalidateQueries({ queryKey: queryKeys.habitData });
    },
  });

  /** Runs a change and says how it went. Resolves true when the backend confirmed it. */
  const run = async (change: () => Promise<Squad[]>, success?: string): Promise<boolean> => {
    try {
      await mutation.mutateAsync(change);
      if (success) toast.success(success);
      return true;
    } catch (error) {
      toast.error(toApiError(error).message);
      return false;
    }
  };

  return { run, change: mutation.mutateAsync, isPending: mutation.isPending };
};
