import apiClient from "@/lib/api-client";
import { RAGAnswer } from "@/types/query";

export async function submitQuery(query: string, documentId?: string | null): Promise<RAGAnswer> {
  const payload = {
    query,
    document_id: documentId || null,
  };
  const response = await apiClient.post<RAGAnswer>("/query", payload, {
    timeout: 60000,
  });
  return response.data;
}
