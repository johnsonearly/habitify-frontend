/** One place for React Query cache keys, so mutations can invalidate exactly what they changed. */
export const queryKeys = {
  user: ["user", "profile"] as const,
  achievements: ["user", "achievements"] as const,
  signInProviders: ["sign-in-providers"] as const,
  /** Prefix of everything derived from habits and check-ins. */
  habitData: ["habits"] as const,
  habits: ["habits", "active"] as const,
  stats: ["habits", "stats"] as const,
  events: ["habits", "events"] as const,
  /** Under `events`, so a check-in refreshes it too. */
  leaderboard: (eventId: string, lane: string, page: number) => ["habits", "events", eventId, "leaderboard", lane, page] as const,
  /** What the homepage knows about events: the same for everyone. */
  publicEvents: ["events", "public"] as const,
  progress: (habitId: string) => ["habits", "progress", habitId] as const,
  /** `week` is a Monday, or "latest". */
  review: (week: string) => ["habits", "review", week] as const,
  squads: ["squads", "mine"] as const,
  notifications: ["notifications", "list"] as const,
  emailPreferences: ["email", "preferences"] as const,
  emailSender: ["email", "sender"] as const,
  /** Prefix of everything on the admin pages about emails. */
  adminEmail: ["admin", "email"] as const,
  notificationPreferences: ["notifications", "preferences"] as const,
};
