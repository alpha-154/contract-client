import { create } from "zustand";
import { DeadlineAlert, Digest } from "@/types/digest";
import { getLatestDigest, getUpcomingDeadlines } from "@/lib/api/digests";

export interface DigestsState {
  latestDigest: Digest | null;
  upcomingDeadlines: DeadlineAlert[];
  selectedWindow: number; // 30 | 60 | 90
  isLoading: boolean;
  error: string | null;

  fetchLatestDigest: () => Promise<void>;
  fetchUpcomingDeadlines: (windowDays?: number) => Promise<void>;
  setWindow: (windowDays: number) => Promise<void>;
  reset: () => void;
}

export const useDigestsStore = create<DigestsState>((set, get) => ({
  latestDigest: null,
  upcomingDeadlines: [],
  selectedWindow: 30,
  isLoading: false,
  error: null,

  fetchLatestDigest: async () => {
    set({ isLoading: true, error: null });
    try {
      const digest = await getLatestDigest();
      set({ latestDigest: digest, isLoading: false });
    } catch (err: any) {
      console.error("Failed to fetch latest digest:", err);
      set({
        error: err.response?.data?.detail || "Failed to load latest deadline digest.",
        isLoading: false,
      });
    }
  },

  fetchUpcomingDeadlines: async (windowDays?: number) => {
    const targetWindow = windowDays ?? get().selectedWindow;
    set({ isLoading: true, error: null });
    try {
      const alerts = await getUpcomingDeadlines(targetWindow);
      set({ upcomingDeadlines: alerts, selectedWindow: targetWindow, isLoading: false });
    } catch (err: any) {
      console.error("Failed to fetch upcoming deadlines:", err);
      set({
        error: err.response?.data?.detail || "Failed to load upcoming contract deadlines.",
        isLoading: false,
      });
    }
  },

  setWindow: async (windowDays: number) => {
    set({ selectedWindow: windowDays });
    await get().fetchUpcomingDeadlines(windowDays);
  },

  reset: () =>
    set({
      latestDigest: null,
      upcomingDeadlines: [],
      selectedWindow: 30,
      isLoading: false,
      error: null,
    }),
}));
