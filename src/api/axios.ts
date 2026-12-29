import axios from "axios";
import { useAuthStore } from "../store/useAuthStore";
import { setReachable } from "../hooks/useConnected";
import { ENDPOINTS } from "./endpoints";

// Live, the website's own address: vercel.json passes these paths on to the backend. That keeps the sign-in
// cookie on one site, because many browsers block cookies from another one.
export const BASE_URL = import.meta.env.PROD ? "" : (import.meta.env.VITE_API_BASE_URL as string) || "http://localhost:8080";

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // MANDATORY: Forces the browser to send the HttpOnly refresh cookie
  headers: {
    "Content-Type": "application/json",
  },
});

// 1. Request Interceptor: Attach the access token dynamically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Lets the backend work out which day it is for this user.
    config.headers["X-Timezone"] = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return config;
  },
  (error) => Promise.reject(error)
);

// 2. Response Interceptor: Handle automatic silent token refreshing
api.interceptors.response.use(
  (response) => {
    setReachable(true);
    return response;
  },
  async (error) => {
    setReachable(Boolean(error.response));
    const originalRequest = error.config;

    // A 401 from /auth means wrong credentials, not an expired token: nothing to refresh.
    const isAuthCall = originalRequest?.url?.startsWith("/auth/");
    // Someone who isn't signed in here has no session to renew. A cookie can outlive a sign-out made offline.
    const hadSession = localStorage.getItem("access_token") !== null;

    // Check if the error is 401 (Expired Access Token) and we haven't already tried to refresh
    if (error.response?.status === 401 && !isAuthCall && hadSession && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        console.log("[Axios Interceptor] Access token expired. Attempting silent refresh...");
        
        // Call the refresh endpoint. The browser automatically appends the refresh_token cookie.
        // Backend contract (AuthController): GET /auth/refresh
        const response = await axios.get<{ accessToken: string }>(
          `${BASE_URL}${ENDPOINTS.auth.refresh}`,
          { withCredentials: true }
        );

        const newAccessToken = response.data.accessToken;
        console.log("[Axios Interceptor] Refresh successful! Updating access token storage.");

        // Store the new token in localStorage
        localStorage.setItem("access_token", newAccessToken);

        // Update the failed request's authorization header with the fresh token
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        // Re-run the original API call seamlessly
        return api(originalRequest);
      } catch (refreshError) {
        // Only the backend can end a session. If it couldn't be reached, the person is still signed in.
        const status = axios.isAxiosError(refreshError) ? refreshError.response?.status : undefined;
        if (status !== 401 && status !== 403) return Promise.reject(refreshError);

        console.error("[Axios Interceptor] Refresh token expired or invalid. Evicting user session.");
        
        // Both tokens are dead. Wipe frontend storage completely and log out.
        localStorage.removeItem("access_token");
        useAuthStore.getState().clearAuth(); 
        
        // Surface the original 401 (not the refresh failure) so callers see "unauthenticated".
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

export default api;