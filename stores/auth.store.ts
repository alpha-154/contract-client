import { create } from "zustand";
import apiClient, { setAccessToken, ApiError } from "@/lib/api-client";

export interface User {
  id: string;
  organization_id: string;
  email: string;
  role: string;
  created_at: string;
}

export interface Organization {
  id: string;
  name: string;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  organization: Organization | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: ApiError | null;

  register: (organizationName: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  organization: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  error: null,

  clearError: () => set({ error: null }),

  register: async (organizationName, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.post("/auth/register", {
        organization_name: organizationName,
        email,
        password,
      });

      const { access_token, user, organization } = response.data;
      setAccessToken(access_token);

      set({
        user,
        organization,
        accessToken: access_token,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
        error: null,
      });
    } catch (err: any) {
      set({ isLoading: false, error: err as ApiError });
      throw err;
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.post("/auth/login", {
        email,
        password,
      });

      const { access_token, user, organization } = response.data;
      setAccessToken(access_token);

      set({
        user,
        organization,
        accessToken: access_token,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
        error: null,
      });
    } catch (err: any) {
      set({ isLoading: false, error: err as ApiError });
      throw err;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await apiClient.post("/auth/logout");
    } catch (e) {
      // Ignore logout errors
    } finally {
      setAccessToken(null);
      set({
        user: null,
        organization: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
        error: null,
      });
    }
  },

  restoreSession: async () => {
    // Avoid re-running session restoration if already initialized
    if (get().isInitialized && get().isAuthenticated) return;

    set({ isLoading: true });
    try {
      // If we don't have access token in memory, trigger a silent refresh first via POST /auth/refresh
      if (!get().accessToken) {
        const refreshRes = await apiClient.post("/auth/refresh");
        if (refreshRes.data?.access_token) {
          setAccessToken(refreshRes.data.access_token);
        }
      }

      const meRes = await apiClient.get("/auth/me");
      const { user, organization, access_token } = meRes.data;

      const activeToken = get().accessToken || access_token;
      if (activeToken) setAccessToken(activeToken);

      set({
        user,
        organization,
        accessToken: activeToken,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
        error: null,
      });
    } catch (err) {
      setAccessToken(null);
      set({
        user: null,
        organization: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
        error: null,
      });
    }
  },
}));
