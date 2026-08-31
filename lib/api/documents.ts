import apiClient from "@/lib/api-client";
import { Document, PresignResponse, PreviewUrlResponse } from "@/types/document";

export async function presignUpload(
  files: Array<{ filename: string; contentType: string; declaredType: string }>
): Promise<PresignResponse> {
  const payload = {
    files: files.map((f) => ({
      filename: f.filename,
      content_type: f.contentType,
      declared_document_type: f.declaredType,
    })),
  };
  const response = await apiClient.post<PresignResponse>("/documents/presign", payload);
  return response.data;
}

export async function confirmUpload(documentId: string): Promise<Document> {
  const response = await apiClient.post<Document>(`/documents/${documentId}/confirm-upload`);
  return response.data;
}

export async function getPreviewUrl(documentId: string): Promise<string> {
  const response = await apiClient.get<PreviewUrlResponse>(`/documents/${documentId}/preview-url`);
  return response.data.preview_url;
}

export async function getDocument(id: string): Promise<Document> {
  const response = await apiClient.get<Document>(`/documents/${id}`);
  return response.data;
}

export async function listDocuments(): Promise<Document[]> {
  const response = await apiClient.get<Document[]>("/documents");
  return response.data;
}

export async function reprocessAsDetectedType(id: string): Promise<Document> {
  const response = await apiClient.post<Document>(`/documents/${id}/reprocess-as-detected-type`);
  return response.data;
}
