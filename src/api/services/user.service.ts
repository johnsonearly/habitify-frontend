import api, { BASE_URL } from "../axios";
import { ENDPOINTS } from "../endpoints";
import { unwrap } from "../unwrap";
import type { Achievement, GuidePart, SuccessResponse, UserProfileDTO } from "../../types";

/** GET /api/v1/user/profile: the signed-in user. The token is attached by the axios interceptor. */
export const getUserProfile = async (): Promise<UserProfileDTO> => {
  const response = await api.get<SuccessResponse<UserProfileDTO>>(ENDPOINTS.user.profile);
  return unwrap(response.data);
};

/** GET /api/v1/user/achievements: all of them, earned or not. */
export const getAchievements = async (): Promise<Achievement[]> => {
  const response = await api.get<SuccessResponse<Achievement[]>>(ENDPOINTS.user.achievements);
  return unwrap(response.data);
};

/** PUT /api/v1/user/guide: this part of the introduction was finished or skipped. */
export const finishGuide = async (done: GuidePart): Promise<void> => {
  await api.put(ENDPOINTS.user.guide, { done });
};

/** GET /auth/providers: which "Continue with" buttons this server can handle. */
export const getSignInProviders = async (): Promise<{ google: boolean }> => {
  const response = await api.get<SuccessResponse<{ google: boolean }>>(ENDPOINTS.auth.providers);
  return unwrap(response.data);
};

/** Leaves the app for Google. The backend sends the person back to /oauth/callback. */
export const goToGoogle = (): void => window.location.assign(`${BASE_URL}${ENDPOINTS.auth.google}`);

/** The same trip, but Google gets connected to the signed-in account. */
export const connectGoogle = async (): Promise<void> => {
  await api.post(ENDPOINTS.user.connectGoogle);
  goToGoogle();
};
