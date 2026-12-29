import { useQuery } from "@tanstack/react-query";

import { getActiveHabits } from "../api/services/habits.service";
import { queryError } from "../api/errors";
import { todayIso } from "../utils/date";
import { readDay } from "../utils/offlineDay";
import { currentUsername } from "../utils/session";
import { queryKeys } from "./queryKeys";

/** `enabled` is off for visitors planning a habit without an account: they have none to ask for. */
export const useHabits = (enabled = true) => {
  const query = useQuery({ queryKey: queryKeys.habits, queryFn: getActiveHabits, enabled });
  return {
    habits: query.data ?? [],
    isLoading: query.isPending,
    error: queryError(query),
    refetch: query.refetch,
  };
};

/**
 * For the dashboard: without a connection it falls back to what this device last knew about today. Only to look at
 * and check in, never as the start of an edit.
 */
export const useTodaysHabits = () => {
  const live = useHabits();
  const kept = live.error?.kind === "network" ? readDay(currentUsername(), todayIso()) : null;
  return kept ? { ...live, habits: kept, error: null } : live;
};
