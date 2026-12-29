/**
 * Every backend path lives here. Services import from this file so a renamed
 * or added endpoint only ever needs changing in one place.
 * The host comes from VITE_API_BASE_URL (see src/api/axios.ts).
 */
export const ENDPOINTS = {
  auth: {
    refresh: "/auth/refresh",
    providers: "/auth/providers",
    google: "/oauth2/authorization/google",
    googleSignUp: "/auth/google/sign-up",
  },
  user: {
    profile: "/api/v1/user/profile",
    events: "/api/v1/user/events",
    guide: "/api/v1/user/guide",
    connectGoogle: "/api/v1/user/google/connect",
  },
  habit: {
    myActive: "/api/v1/habit/my-active-habit",
    stats: "/api/v1/habit/stats",
    create: "/api/v1/habit/create-habit",
    generate: "/api/v1/habit/generate-habits",
    checkIn: "/api/v1/habit/check-in",
    undoCheckIn: (id: string) => `/api/v1/habit/${id}/check-in`,
    update: (id: string) => `/api/v1/habit/update-habit/${id}`,
    progress: (id: string) => `/api/v1/habit/${id}/progress`,
    skip: (id: string) => `/api/v1/habit/${id}/skip`,
    reschedule: (id: string) => `/api/v1/habit/${id}/reschedule`,
    archive: (id: string) => `/api/v1/habit/${id}/archive`,
    pause: (id: string) => `/api/v1/habit/${id}/pause`,
    resume: (id: string) => `/api/v1/habit/${id}/resume`,
    byId: (id: string) => `/api/v1/habit/${id}`,
    weeklyReview: "/api/v1/habit/weekly-review",
  },
  group: {
    mine: "/api/v1/group/mine",
    join: "/api/v1/group/join",
    byId: (id: string) => `/api/v1/group/${id}`,
    sharing: (id: string) => `/api/v1/group/${id}/sharing`,
    membership: (id: string) => `/api/v1/group/${id}/membership`,
    goal: (id: string) => `/api/v1/group/${id}/goal`,
    cheer: (id: string) => `/api/v1/group/${id}/cheer`,
    inviteCode: (id: string) => `/api/v1/group/${id}/invite-code`,
    member: (id: string, memberId: string) => `/api/v1/group/${id}/members/${memberId}`,
  },
  notifications: {
    list: "/api/v1/notifications",
    read: "/api/v1/notifications/read",
    preferences: "/api/v1/notifications/preferences",
    push: "/api/v1/notifications/push-subscriptions",
    pushTest: "/api/v1/notifications/push-subscriptions/test",
  },
} as const;
