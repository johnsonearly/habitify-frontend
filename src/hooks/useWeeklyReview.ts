import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getWeeklyReview, saveWeeklyReview } from "../api/services/habits.service";
import { toApiError } from "../api/errors";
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
      return queryClient.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
  return {
    review: query.data ?? null,
    isLoading: query.isPending,
    error: query.error ? toApiError(query.error) : null,
    refetch: query.refetch,
    save: save.mutateAsync,
    isSaving: save.isPending,
    saveError: save.error ? toApiError(save.error) : null,
  };
};
