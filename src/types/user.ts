/** Mirrors dto.GuideRequest.Part: the parts of the introduction. */
export type GuidePart = "WELCOME" | "TOUR";

/** Mirrors com.johnson.habit.dto.UserProfileDTO (GET /api/v1/user/profile). */
export interface UserProfileDTO {
  name: string;
  xp: number;
  /** Worked out by the backend (Progression.java), like the rest of these. */
  level: number;
  xpIntoLevel: number;
  xpPerLevel: number;
  xpPerSession: number;
  xpPerSmallVersion: number;
  memberSince: string | null;
  googleConnected: boolean;
  /** Finished or skipped. Missing while an older backend is running, so only an explicit false means "not yet". */
  welcomeSeen?: boolean;
  tourSeen?: boolean;
}
