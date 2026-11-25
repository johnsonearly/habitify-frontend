/**
 * Every backend path lives here. Services import from this file so a renamed
 * or added endpoint only ever needs changing in one place.
 * The host comes from VITE_API_BASE_URL (see src/api/axios.ts).
 */
export const ENDPOINTS = {
  auth: {
    refresh: "/auth/refresh",
  },
  user: {
    profile: "/api/v1/user/profile",
  },
  habit: {
    myActive: "/api/v1/habit/my-active-habit",
    checkIn: "/api/v1/habit/check-in",
  },
} as const;
