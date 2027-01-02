
export interface UserData {
  username: string;
  email: string;
  /** They ticked the box for emails about achievements and their squad. */
  emailUpdates?: boolean;
  password?: string; // Optional because you won't need password when reading user state later
}


export interface AuthResponse {
  status: number;
  message: string;
  accessToken: string
  user?: {
    username: string;
  };
}