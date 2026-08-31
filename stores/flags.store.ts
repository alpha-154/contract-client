import { create } from "zustand";
import {
  Flag,
  FlagStatus,
  ReviewAction,
  getFlags,
  getDocumentFlags,
  reviewFlag as apiReviewFlag,
  reauditDocument as apiReauditDocument,
  reauditAllDocuments as apiReauditAllDocuments,
} from "../lib/api/flags";

export interface FlagsState {
  flags: Flag[];
  isLoading: boolean;
  error: string | null;
  actionError: string | null;

  fetchFlags: (documentId?: string, filters?: { status?: string; severity?: string }) => Promise<void>;
  reviewFlag: (flagId: string, action: ReviewAction, dismissalReason?: string) => Promise<Flag>;
  reauditDocument: (documentId: string) => Promise<void>;
  reauditAllDocuments: () => Promise<void>;
  reset: () => void;
  clearActionError: () => void;
}

export const useFlagsStore = create<FlagsState>((set, get) => ({
  flags: [],
  isLoading: false,
  error: null,
  actionError: null,

  fetchFlags: async (documentId, filters) => {
    set({ isLoading: true, error: null });
    try {
      let data: Flag[] = [];
      if (documentId) {
        data = await getDocumentFlags(documentId);
      } else {
        data = await getFlags(filters);
      }
      set({ flags: data, isLoading: false });
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || "Failed to fetch risk flags.";
      set({ error: errMsg, isLoading: false });
    }
  },

  reviewFlag: async (flagId: string, action: ReviewAction, dismissalReason?: string) => {
    set({ actionError: null });
    const previousFlags = get().flags;

    // Map review action to target FlagStatus
    const targetStatus: FlagStatus =
      action === "approve"
        ? "approved"
        : action === "dismiss"
        ? "dismissed"
        : "escalated";

    // 1. OPTIMISTIC UPDATE: Immediately update local state
    set({
      flags: previousFlags.map((f) => {
        if (f.id === flagId) {
          return {
            ...f,
            status: targetStatus,
            dismissal_reason: action === "dismiss" ? dismissalReason || null : null,
            reviewed_at: new Date().toISOString(),
          };
        }
        return f;
      }),
    });

    // 2. Execute API Request & ROLLBACK ON ERROR
    try {
      const updatedFlag = await apiReviewFlag(flagId, {
        action,
        dismissal_reason: dismissalReason,
      });

      // Replace with server-confirmed flag object
      set({
        flags: get().flags.map((f) => (f.id === flagId ? updatedFlag : f)),
      });

      return updatedFlag;
    } catch (err: any) {
      const errMsg =
        err.response?.data?.detail ||
        `Failed to ${action} flag. Changes were reverted.`;

      // 3. ROLLBACK ON ERROR: Restore previous state snapshot
      set({
        flags: previousFlags,
        actionError: errMsg,
      });

      throw new Error(errMsg);
    }
  },

  reauditDocument: async (documentId: string) => {
    set({ isLoading: true, error: null });
    try {
      await apiReauditDocument(documentId);
      // Refresh flags after triggering re-audit
      await get().fetchFlags(documentId);
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || "Failed to enqueue document re-audit.";
      set({ error: errMsg, isLoading: false });
    }
  },

  reauditAllDocuments: async () => {
    set({ isLoading: true, error: null });
    try {
      await apiReauditAllDocuments();
      // Refresh all flags
      await get().fetchFlags();
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || "Failed to enqueue corpus-wide re-audit.";
      set({ error: errMsg, isLoading: false });
    }
  },

  reset: () => set({ flags: [], isLoading: false, error: null, actionError: null }),
  clearActionError: () => set({ actionError: null }),
}));
