import { create } from "zustand";
import { ChatMessage, RAGAnswer } from "@/types/query";
import { submitQuery } from "@/lib/api/query";

export interface QueryState {
  messages: ChatMessage[];
  selectedDocumentId: string | null;
  isLoading: boolean;
  error: string | null;

  setSelectedDocumentId: (id: string | null) => void;
  askQuestion: (query: string) => Promise<void>;
  clearChat: () => void;
}

export const useQueryStore = create<QueryState>((set, get) => ({
  messages: [],
  selectedDocumentId: null,
  isLoading: false,
  error: null,

  setSelectedDocumentId: (id: string | null) => set({ selectedDocumentId: id }),

  askQuestion: async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substring(7),
      role: "user",
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    set((state) => ({
      messages: [...state.messages, userMsg],
      isLoading: true,
      error: null,
    }));

    try {
      const docScope = get().selectedDocumentId;
      const ragRes: RAGAnswer = await submitQuery(trimmed, docScope);

      const assistantMsg: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        role: "assistant",
        content: ragRes.answer,
        answerObj: ragRes,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      set((state) => ({
        messages: [...state.messages, assistantMsg],
      }));
    } catch (err: any) {
      const errMsg = err.message || err.detail || "Failed to process question. Please try again.";
      const errorAssistantMsg: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        role: "assistant",
        content: `Error: ${errMsg}`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      set((state) => ({
        messages: [...state.messages, errorAssistantMsg],
        error: errMsg,
      }));
    } finally {
      set({ isLoading: false });
    }
  },

  clearChat: () => set({ messages: [], error: null }),
}));
