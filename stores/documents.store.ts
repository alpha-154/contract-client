import { create } from "zustand";
import axios from "axios";
import { Document } from "@/types/document";
import {
  listDocuments,
  presignUpload,
  confirmUpload,
  reprocessAsDetectedType,
} from "@/lib/api/documents";

export interface UploadTask {
  id: string;
  file: File;
  progress: number;
  status: "pending" | "uploading" | "confirming" | "success" | "error";
  error?: string;
}

export interface DocumentsState {
  documents: Document[];
  uploadQueue: UploadTask[];
  isLoading: boolean;
  error: string | null;
  pollingIntervalId: any | null;

  fetchDocuments: () => Promise<void>;
  uploadFiles: (files: File[], declaredType: string) => Promise<void>;
  reprocess: (id: string) => Promise<void>;
  startPolling: () => void;
  stopPolling: () => void;
  reset: () => void;
}

export const useDocumentsStore = create<DocumentsState>((set, get) => ({
  documents: [],
  uploadQueue: [],
  isLoading: false,
  error: null,
  pollingIntervalId: null,

  reset: () => set({ documents: [], uploadQueue: [], isLoading: false, error: null }),

  fetchDocuments: async () => {
    try {
      const docs = await listDocuments();
      set({ documents: docs, error: null });
    } catch (err: any) {
      set({ error: err.message || "Failed to fetch documents" });
    }
  },

  uploadFiles: async (files: File[], declaredType: string) => {
    if (!files.length) return;

    set({ isLoading: true, error: null });

    const newTasks: UploadTask[] = files.map((f) => ({
      id: Math.random().toString(36).substring(7),
      file: f,
      progress: 0,
      status: "pending",
    }));

    set((state) => ({ uploadQueue: [...state.uploadQueue, ...newTasks] }));

    try {
      // 1. Presign batch
      const presignReq = files.map((f) => ({
        filename: f.name,
        contentType: f.type || "application/pdf",
        declaredType,
      }));

      const presignRes = await presignUpload(presignReq);

      // 2. Perform direct S3 PUT upload & confirm for each file
      const uploadPromises = files.map(async (file, index) => {
        const presignItem = presignRes.documents[index];
        const task = newTasks[index];

        if (!presignItem) return;

        // Update task status -> uploading
        set((state) => ({
          uploadQueue: state.uploadQueue.map((t) =>
            t.id === task.id ? { ...t, status: "uploading", progress: 5 } : t
          ),
        }));

        try {
          // Direct PUT to S3 presigned URL without app Bearer token
          await axios.put(presignItem.upload_url, file, {
            headers: {
              "Content-Type": file.type || "application/pdf",
            },
            onUploadProgress: (progressEvent) => {
              const total = progressEvent.total || file.size;
              const currentProgress = Math.round((progressEvent.loaded * 100) / total);
              set((state) => ({
                uploadQueue: state.uploadQueue.map((t) =>
                  t.id === task.id ? { ...t, progress: currentProgress } : t
                ),
              }));
            },
          });

          // Confirm upload
          set((state) => ({
            uploadQueue: state.uploadQueue.map((t) =>
              t.id === task.id ? { ...t, status: "confirming", progress: 95 } : t
            ),
          }));

          await confirmUpload(presignItem.document_id);

          set((state) => ({
            uploadQueue: state.uploadQueue.map((t) =>
              t.id === task.id ? { ...t, status: "success", progress: 100 } : t
            ),
          }));
        } catch (uploadErr: any) {
          set((state) => ({
            uploadQueue: state.uploadQueue.map((t) =>
              t.id === task.id
                ? { ...t, status: "error", error: uploadErr.message || "Upload failed" }
                : t
            ),
          }));
        }
      });

      await Promise.all(uploadPromises);
      await get().fetchDocuments();
      get().startPolling();
    } catch (err: any) {
      set({ error: err.message || "Bulk upload presigning failed" });
    } finally {
      set({ isLoading: false });
    }
  },

  reprocess: async (id: string) => {
    try {
      await reprocessAsDetectedType(id);
      await get().fetchDocuments();
      get().startPolling();
    } catch (err: any) {
      set({ error: err.message || "Failed to reprocess document" });
    }
  },

  startPolling: () => {
    if (get().pollingIntervalId) return;

    const intervalId = setInterval(async () => {
      await get().fetchDocuments();
      const docs = get().documents;
      const hasActive = docs.some((d) =>
        ["pending_upload", "uploaded", "processing"].includes(d.status)
      );

      if (!hasActive) {
        get().stopPolling();
      }
    }, 3000);

    set({ pollingIntervalId: intervalId });
  },

  stopPolling: () => {
    const id = get().pollingIntervalId;
    if (id) {
      clearInterval(id);
      set({ pollingIntervalId: null });
    }
  },
}));
