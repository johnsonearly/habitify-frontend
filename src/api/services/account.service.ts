import axios from "axios";

import { BASE_URL } from "../axios";
import { ENDPOINTS } from "../endpoints";

// None of these need an account to be signed in, so they don't say who happens to be.
const post = async (path: string, body: Record<string, string>): Promise<void> => {
  await axios.post(`${BASE_URL}${path}`, body);
};

/** The answer is the same whether or not there is such an account. */
export const forgotPassword = (login: string) => post(ENDPOINTS.auth.forgotPassword, { login });
export const resetPassword = (token: string, password: string) => post(ENDPOINTS.auth.resetPassword, { token, password });
export const confirmEmail = (token: string) => post(ENDPOINTS.auth.confirmEmail, { token });
