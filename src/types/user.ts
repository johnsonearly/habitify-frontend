/** Mirrors com.johnson.habit.dto.UserProfileDTO (GET /api/v1/user/profile). */
export interface UserProfileDTO {
  name: string;
  level: number;
  totalPoints: number;
  xp: number;
}

export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
  username: string;
  bio?: string;
  phoneNumber?: string;
}

export interface UserStats {
  totalHabits: number;
  completedToday: number;
  totalPoints: number;
  longestStreak: number;
}