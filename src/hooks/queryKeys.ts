/** One place for React Query cache keys, so mutations can invalidate exactly what they changed. */
export const queryKeys = {
  user: ["user", "profile"] as const,
  signInProviders: ["sign-in-providers"] as const,
  /** Prefix of everything derived from habits and check-ins. */
  habitData: ["habits"] as const,
  habits: ["habits", "active"] as const,
  stats: ["habits", "stats"] as const,
  progress: (habitId: string) => ["habits", "progress", habitId] as const,
  /** `week` is a Monday, or "latest". */
  review: (week: string) => ["habits", "review", week] as const,
  squads: ["squads", "mine"] as const,
  notifications: ["notifications", "list"] as const,
  notificationPreferences: ["notifications", "preferences"] as const,
};
