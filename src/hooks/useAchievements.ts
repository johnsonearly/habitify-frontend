import { useQuery } from "@tanstack/react-query";

import { getAchievements } from "../api/services/user.service";
import { queryError } from "../api/errors";
import { queryKeys } from "./queryKeys";

export const useAchievements = () => {
  const query = useQuery({ queryKey: queryKeys.achievements, queryFn: getAchievements });
  return { achievements: query.data ?? null, error: queryError(query), refetch: query.refetch };
};
