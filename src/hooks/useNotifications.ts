import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getNotificationPreferences,
  getNotifications,
  markNotificationsRead,
  saveNotificationPreferences,
} from "../api/services/notifications.service";
import { toApiError } from "../api/errors";
import { queryKeys } from "./queryKeys";

export const useNotifications = () => {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: queryKeys.notifications, queryFn: getNotifications, refetchInterval: 60_000 });
  const read = useMutation({
    mutationFn: markNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
  });
  return {
    items: query.data?.items ?? [],
    unread: query.data?.unread ?? 0,
    isLoading: query.isPending,
    error: query.error ? toApiError(query.error) : null,
    refetch: query.refetch,
    markAllRead: read.mutate,
  };
};

export const useNotificationPreferences = () => {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: queryKeys.notificationPreferences, queryFn: getNotificationPreferences });
  const save = useMutation({
    mutationFn: saveNotificationPreferences,
    onSuccess: (saved) => queryClient.setQueryData(queryKeys.notificationPreferences, saved),
  });
  return {
    preferences: query.data ?? null,
    error: query.error ? toApiError(query.error) : null,
    refetch: query.refetch,
    save: save.mutateAsync,
    isSaving: save.isPending,
  };
};
