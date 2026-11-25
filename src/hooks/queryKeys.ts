/** One place for React Query cache keys, so mutations can invalidate exactly what they changed. */
export const queryKeys = {
  user: ["user", "profile"] as const,
  habits: ["habits", "active"] as const,
};
