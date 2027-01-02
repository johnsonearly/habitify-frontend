import { create } from "zustand";
import api from "../api/axios.ts";
import { ENDPOINTS } from "../api/endpoints.ts";
import { queryClient } from "../api/queryClient.ts";
import type { AuthResponse, UserData } from "../types/auth.ts";
import { AxiosError } from "axios";
import { claimBrowser, releaseBrowser } from "../utils/push.ts";
import { dropPending, reloadPending, sendPending } from "../hooks/usePendingCheckIns.ts";
import { forgetDays } from "../utils/offlineDay.ts";
import { clearDraft } from "../utils/habitDraft.ts";
import { clearStarterHabit } from "../utils/starterHabit.ts";
import { forgetEvent } from "../utils/eventIntent.ts";

// Set when the backend couldn't be told about a sign-out, so its session cookie is still in this browser.
const UNFINISHED = "squadup:unfinished-sign-out";

/** Ends a session that was signed out of without a connection. Runs on opening and when the connection returns. */
export const finishSignOut = async (): Promise<void> => {
  if (!localStorage.getItem(UNFINISHED) || localStorage.getItem("access_token")) return;
  await api.post("/auth/logout").then(() => localStorage.removeItem(UNFINISHED), () => {});
};

const startSession = (accessToken: string) => {
  localStorage.removeItem(UNFINISHED); // signing in replaced the old cookie
  // Someone else may have been signed in here before.
  queryClient.clear();
  forgetDays();
  localStorage.setItem("access_token", accessToken);
  reloadPending();
  void sendPending();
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
  /** Finishes a new Google account. The backend remembers who they are in a short-lived cookie. */
  registerWithGoogle: (dateOfBirth: string, emailUpdates: boolean) => Promise<{ success: boolean }>;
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

  registerWithGoogle: async (dateOfBirth, emailUpdates) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post<{ accessToken: string }>(ENDPOINTS.auth.googleSignUp, { dateOfBirth, emailUpdates });
      startSession(response.data.accessToken);
      set({ user: null, isLoading: false });
      return { success: true };
    } catch (err) {
      const message = (err as AxiosError<{ message?: string }>).response?.data?.message;
      set({ error: message || "We couldn't create your account. Please try again.", isLoading: false });
      return { success: false };
    }
  },

  logoutUser: async () => {
    try {
      await releaseBrowser().catch(() => {});
      await api.post("/auth/logout");
    } catch (err) {
      localStorage.setItem(UNFINISHED, "1");
      console.error("[Zustand Store] Remote logout session clear failed:", err);
    } finally {
      // Always flush the client data layers clean
      dropPending(); // needs to know who is signed in, so before the token goes
      forgetDays();
      localStorage.removeItem("access_token");
      queryClient.clear();
      clearDraft();
      clearStarterHabit();
      forgetEvent();
      set({ user: null, error: null }); 
    }
  },

  clearAuth: () => {
    localStorage.removeItem("access_token");
    forgetDays();
    reloadPending();
    set({ user: null, error: "Your session has expired. Please sign in again." });
  }
}));