/** Mirrors com.johnson.habit.dto.UserProfileDTO (GET /api/v1/user/profile). */
export interface UserProfileDTO {
  name: string;
  level: number;
  totalPoints: number;
  xp: number;
  memberSince: string | null;
  googleConnected: boolean;
}
