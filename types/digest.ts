export interface DeadlineAlert {
  document_id: string;
  filename: string;
  document_type: string;
  deadline_type: "expiration" | "renewal" | "effective" | string;
  deadline_date: string;
  days_remaining: number;
}

export interface Digest {
  id: string;
  organization_id?: string | null;
  generated_at: string;
  digest_json: {
    generated_at: string;
    summary: Record<string, number>;
    windows: Record<string, DeadlineAlert[]>;
  };
}
