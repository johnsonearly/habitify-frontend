import type { DayOfWeek } from "./habit";

export type NotificationType = "HABIT_REMINDER" | "MISSED_SESSION" | "PROGRESS" | "WEEKLY_REVIEW" | "SQUAD";

/** Mirrors dto.notification.NotificationListDTO (GET /api/v1/notifications). */
export interface NotificationList {
  unread: number;
  items: NotificationItem[];
}

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  link: string;
  createdAt: string;
  read: boolean;
}

/** Mirrors dto.notification.NotificationPreferencesDTO. Times are "HH:mm" in the user's own zone. */
export interface NotificationPreferences {
  habitReminders: boolean;
  missedSessions: boolean;
  progress: boolean;
  weeklyReview: boolean;
  squad: boolean;
  reviewDay: DayOfWeek;
  reviewTime: string;
  quietFrom: string | null;
  quietTo: string | null;
  timezone: string;
  /** Null when the server isn't set up to send browser notifications. */
  pushPublicKey: string;
}
