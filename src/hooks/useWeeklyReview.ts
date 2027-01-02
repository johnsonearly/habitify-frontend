import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getWeeklyReview, saveWeeklyReview } from "../api/services/habits.service";
import { queryError, toApiError } from "../api/errors";
import { queryKeys } from "./queryKeys";

export const useWeeklyReview = (week: string | null) => {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.review(week ?? "latest"),
    queryFn: () => getWeeklyReview(week ?? undefined),
  });
  const save = useMutation({
    mutationFn: saveWeeklyReview,
    onSuccess: (saved) => {
      queryClient.setQueryData(queryKeys.review(week ?? "latest"), saved);
      // It can complete a quest in an event, with XP.
      return Promise.all([queryKeys.stats, queryKeys.events, queryKeys.user].map((queryKey) => queryClient.invalidateQueries({ queryKey })));
    },
  });
  return {
    review: query.data ?? null,
    isLoading: query.isPending,
    error: queryError(query),
    refetch: query.refetch,
    save: save.mutateAsync,
    isSaving: save.isPending,
    saveError: save.error ? toApiError(save.error) : null,
  };
};
