import api from "../axios";
import { ENDPOINTS } from "../endpoints";
import { unwrap } from "../unwrap";
import type { NotificationList, NotificationPreferences, SuccessResponse } from "../../types";

/** Also tells the backend which time zone the user is in now, so reminders come at the right local time. */
export const getNotifications = async (): Promise<NotificationList> => {
  const response = await api.get<SuccessResponse<NotificationList>>(ENDPOINTS.notifications.list);
  return unwrap(response.data);
};

export const markNotificationsRead = async (): Promise<void> => {
  await api.put(ENDPOINTS.notifications.read);
};

export const getNotificationPreferences = async (): Promise<NotificationPreferences> => {
  const response = await api.get<SuccessResponse<NotificationPreferences>>(ENDPOINTS.notifications.preferences);
  return unwrap(response.data);
};

export const saveNotificationPreferences = async (preferences: NotificationPreferences): Promise<NotificationPreferences> => {
  const response = await api.put<SuccessResponse<NotificationPreferences>>(ENDPOINTS.notifications.preferences, preferences);
  return unwrap(response.data);
};

export const savePushSubscription = async (subscription: { endpoint: string; p256dh: string; auth: string }): Promise<void> => {
  await api.post(ENDPOINTS.notifications.push, subscription);
};

export const deletePushSubscription = async (endpoint: string): Promise<void> => {
  await api.delete(ENDPOINTS.notifications.push, { data: { endpoint } });
};

/** Whether this browser's push service accepted the message. */
export const sendTestPush = async (endpoint: string): Promise<boolean> => {
  const response = await api.post<SuccessResponse<boolean>>(ENDPOINTS.notifications.pushTest, { endpoint });
  return unwrap(response.data);
};

type ClientEvent = "RECOVERY_STARTED" | "WEEKLY_REFLECTION_VIEWED" | "NOTIFICATION_OPENED";

/** For the measures in the backend's docs/METRICS.md. Losing one must never get in the user's way. */
export const recordEvent = (type: ClientEvent, subjectId?: string): void => {
  api.post(ENDPOINTS.user.events, { type, subjectId }).catch(() => {});
};
