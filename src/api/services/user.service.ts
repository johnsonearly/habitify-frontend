import api, { BASE_URL } from "../axios";
import { ENDPOINTS } from "../endpoints";
import { unwrap } from "../unwrap";
import type { SuccessResponse, UserProfileDTO } from "../../types";

/** GET /api/v1/user/profile: the signed-in user. The token is attached by the axios interceptor. */
export const getUserProfile = async (): Promise<UserProfileDTO> => {
  const response = await api.get<SuccessResponse<UserProfileDTO>>(ENDPOINTS.user.profile);
  return unwrap(response.data);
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
