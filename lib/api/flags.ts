import apiClient from "../api-client";

export type FlagSeverity = "low" | "medium" | "high" | "critical";
export type FlagStatus = "pending_review" | "approved" | "dismissed" | "escalated";
export type ReviewAction = "approve" | "dismiss" | "escalate";

export interface Flag {
  id: string;
  document_id: string;
  organization_id: string;
  rubric_rule_id: string;
  rule_name: string;
  rule_description: string;
  check_type: "presence" | "absence";
  severity: FlagSeverity;
  status: FlagStatus;
  evidence_chunk_ids: string[] | null;
  explanation: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  dismissal_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReviewFlagPayload {
  action: ReviewAction;
  dismissal_reason?: string;
}

export interface ReauditResponse {
  message: string;
  document_id?: string;
  status: string;
}

/**
 * Fetch all flags for the organization, with optional status/severity/document filters.
 */
export async function getFlags(params?: {
  status?: string;
  severity?: string;
  document_id?: string;
}): Promise<Flag[]> {
  const response = await apiClient.get<Flag[]>("/flags", { params });
  return response.data;
}

/**
 * Fetch flags for a specific document.
 */
export async function getDocumentFlags(documentId: string): Promise<Flag[]> {
  const response = await apiClient.get<Flag[]>(`/documents/${documentId}/flags`);
  return response.data;
}

/**
 * Submit human review action (approve, dismiss, escalate) for a risk flag.
 */
export async function reviewFlag(
  flagId: string,
  payload: ReviewFlagPayload
): Promise<Flag> {
  const response = await apiClient.post<Flag>(`/flags/${flagId}/review`, payload);
  return response.data;
}

/**
 * Trigger background re-audit for a single document.
 */
export async function reauditDocument(documentId: string): Promise<ReauditResponse> {
  const response = await apiClient.post<ReauditResponse>(`/documents/${documentId}/reaudit`);
  return response.data;
}

/**
 * Trigger background corpus-wide re-audit across all organization documents.
 */
export async function reauditAllDocuments(): Promise<ReauditResponse> {
  const response = await apiClient.post<ReauditResponse>("/documents/reaudit-all");
  return response.data;
}
