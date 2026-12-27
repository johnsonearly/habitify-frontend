import { create } from "zustand";
import api from "../api/axios.ts";
import { ENDPOINTS } from "../api/endpoints.ts";
import { queryClient } from "../api/queryClient.ts";
import type { AuthResponse, UserData } from "../types/auth.ts";
import { AxiosError } from "axios";
import { claimBrowser, releaseBrowser } from "../utils/push.ts";

const startSession = (accessToken: string) => {
  // Someone else may have been signed in here before.
  queryClient.clear();
  localStorage.setItem("access_token", accessToken);
  void claimBrowser().catch(() => {});
};

// Strictly expecting username tracking across your components
interface AuthState {
  user: { username: string } | null; 
  isLoading: boolean;
  error: string | null;
  registerUser: (userData: UserData) => Promise<{ success: boolean }>;
  loginUser: (credentials: Omit<UserData, "email">) => Promise<{ success: boolean }>;
  /** Google sign-in leaves the session in a cookie; this trades it for an access token. */
  finishGoogleSignIn: () => Promise<{ success: boolean }>;
  logoutUser: () => Promise<void>;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null, 
  isLoading: false,
  error: null,

registerUser: async (userData: UserData) => {
  set({ isLoading: true, error: null });
  try {
    const response = await api.post<AuthResponse>("/auth/signup", userData);
    
    const { accessToken, user } = response.data;
    if (!accessToken) throw new Error("No access token in the response");

    startSession(accessToken);

    const validatedUser = user ? { username: user.username } : null;
    set({ user: validatedUser, isLoading: false });
    return { success: true };
    
  } catch (err) {
    const axiosError = err as AxiosError<{ message?: string; error?: string }>;
    const errorMessage = 
      axiosError.response?.data?.message || 
      axiosError.response?.data?.error || 
      "An error occurred during registration.";
    
    set({ error: errorMessage, isLoading: false });
    return { success: false };
  }
},

loginUser: async (credentials) => {
  set({ isLoading: true, error: null });
  try {
    const response = await api.post<AuthResponse>("/auth/login", credentials);
    
    const { accessToken, user } = response.data;
    if (!accessToken) throw new Error("No access token in the response");

    startSession(accessToken);

    const validatedUser = user ? { username: user.username } : null;
    set({ user: validatedUser, isLoading: false });
    return { success: true };
    
  } catch (err) {
    const axiosError = err as AxiosError<{ message?: string; error?: string }>;
    const errorMessage = 
      axiosError.response?.data?.message || 
      axiosError.response?.data?.error || 
      "Invalid username or password.";

    set({ error: errorMessage, isLoading: false });
    return { success: false };
  }
},

  finishGoogleSignIn: async () => {
    try {
      const response = await api.get<{ accessToken: string }>(ENDPOINTS.auth.refresh);
      startSession(response.data.accessToken);
      set({ user: null, error: null });
      return { success: true };
    } catch {
      return { success: false };
    }
  },

  logoutUser: async () => {
    try {
      await releaseBrowser().catch(() => {});
      await api.post("/auth/logout");
    } catch (err) {
      console.error("[Zustand Store] Remote logout session clear failed:", err);
    } finally {
      // Always flush the client data layers clean
      localStorage.removeItem("access_token");
      queryClient.clear();
      set({ user: null, error: null }); 
    }
  },

  clearAuth: () => {
    localStorage.removeItem("access_token");
    set({ user: null, error: "Your session has expired. Please sign in again." });
  }
}));