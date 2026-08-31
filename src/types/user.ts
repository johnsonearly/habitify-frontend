export interface User {
  id: string;
  name: string;
  email: string;

  avatar?: string;
  bio?: string;

  totalPoints: number;
  totalHabits: number;
  streak: number;

  createdAt?: string;
  updatedAt?: string;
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