export interface CitationRef {
  chunk_id: string;
  section_label: string | null;
  snippet: string;
  full_text: string;
}

export interface RAGAnswer {
  answer: string;
  citations: CitationRef[];
  confidence: number;
  insufficient_context: boolean;
  served_from?: "exact_cache" | "semantic_cache" | "live";
  latency_ms?: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  answerObj?: RAGAnswer;
  timestamp: string;
}
