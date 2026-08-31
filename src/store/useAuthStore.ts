import { create } from "zustand";
import api from "../api/axios.ts";
import type { UserData } from "../types/auth.ts";
import { AxiosError } from "axios";

// Strictly expecting username tracking across your components
interface AuthState {
  user: { username: string } | null; 
  isLoading: boolean;
  error: string | null;
  registerUser: (userData: UserData) => Promise<{ success: boolean }>;
  loginUser: (credentials: Omit<UserData, "email">) => Promise<{ success: boolean }>;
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
    const response = await api.post<any>("/auth/signup", userData);
    
    // BULLETPROOF UNPACKING:
    // If your backend wrapped everything in a "body" key, we grab that. Otherwise, use response.data directly.
    const targetData = response.data.body ? response.data.body : response.data;
    
    const accessToken = targetData.accessToken;
    const user = targetData.user;

    if (accessToken) {
      console.log("[Zustand Store] Token successfully unpacked! Committing to storage.");
      localStorage.setItem("access_token", accessToken);
    } else {
      console.warn("[Zustand Store] Critical: Token not found in response payload object.", response.data);
    }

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
    const response = await api.post<any>("/auth/login", credentials);
    
    // BULLETPROOF UNPACKING:
    const targetData = response.data.body ? response.data.body : response.data;
    
    const accessToken = targetData.accessToken;
    const user = targetData.user;

    if (accessToken) {
      console.log("[Zustand Store] Token successfully unpacked! Committing to storage.");
      localStorage.setItem("access_token", accessToken);
    } else {
      console.warn("[Zustand Store] Critical: Token not found in response payload object.", response.data);
    }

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

  logoutUser: async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.error("[Zustand Store] Remote logout session clear failed:", err);
    } finally {
      // Always flush the client data layers clean
      localStorage.removeItem("access_token");
      set({ user: null, error: null }); 
    }
  },

  clearAuth: () => {
    localStorage.removeItem("access_token");
    set({ user: null, error: "Your session has expired. Please sign in again." });
  }
}));