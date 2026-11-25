import api from "../axios";
import { ENDPOINTS } from "../endpoints";
import { unwrap } from "../unwrap";
import type { SuccessResponse, UserProfileDTO } from "../../types";

/** GET /api/v1/user/profile: the signed-in user. The token is attached by the axios interceptor. */
export const getUserProfile = async (): Promise<UserProfileDTO> => {
  const response = await api.get<SuccessResponse<UserProfileDTO>>(ENDPOINTS.user.profile);
  return unwrap(response.data);
};
