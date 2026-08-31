export type DocumentType =
  | "legal_document"
  | "vendor_agreement"
  | "purchase_order"
  | "contract"
  | "general";

export type DocumentStatus =
  | "pending_upload"
  | "uploaded"
  | "processing"
  | "processed"
  | "failed";

export interface Document {
  id: string;
  organization_id: string;
  original_filename: string;
  storage_key: string;
  file_size_bytes: number;
  declared_document_type: DocumentType | string;
  detected_document_type: DocumentType | string | null;
  type_mismatch: boolean;
  status: DocumentStatus;
  effective_date: string | null;
  expiration_date: string | null;
  renewal_deadline: string | null;
  renewal_type: string | null;
  extraction_confidence: number | null;
  created_at: string;
  updated_at: string;
}

export interface PresignItem {
  document_id: string;
  upload_url: string;
  storage_key: string;
}

export interface PresignResponse {
  documents: PresignItem[];
}

export interface PreviewUrlResponse {
  preview_url: string;
}
