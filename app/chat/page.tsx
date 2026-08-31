"use client";

import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryStore } from "@/stores/query.store";
import { useDocumentsStore } from "@/stores/documents.store";
import { CitationChip } from "@/components/chat/citation-chip";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip";
import {
  Send,
  Bot,
  User,
  AlertCircle,
  FileQuestion,
  Sparkles,
  Layers,
  FileText,
  Loader2,
  Trash2,
  Zap,
  Clock,
} from "lucide-react";

const querySchema = z.object({
  query: z.string().trim().min(1, "Question cannot be empty"),
});

type QueryFormValues = z.infer<typeof querySchema>;

export default function ChatPage() {
  const { messages, selectedDocumentId, isLoading, askQuestion, setSelectedDocumentId, clearChat } =
    useQueryStore();
  const { documents, fetchDocuments } = useDocumentsStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  const form = useForm<QueryFormValues>({
    resolver: zodResolver(querySchema),
    defaultValues: { query: "" },
  });

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const onSubmit = async (values: QueryFormValues) => {
    const q = values.query;
    form.reset();
    await askQuestion(q);
  };

  const renderLatencyBadge = (msg: any) => {
    if (!msg.answerObj || msg.role !== "assistant") return null;

    const latencyMs = msg.answerObj.latency_ms ?? 0;
    const latencySec = (latencyMs / 1000).toFixed(2);
    const servedFrom = msg.answerObj.served_from || "live";

    let badgeText = `${latencySec}s · live`;
    let badgeColor = "text-slate-400 border-slate-800 bg-slate-900/60";
    let tooltipText = "Response computed live via hybrid search & LLM reranking.";

    if (servedFrom === "exact_cache") {
      badgeText = `${latencySec}s · cached (exact)`;
      badgeColor = "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
      tooltipText = "Exact match hit: Served near-instantly from Redis hash cache.";
    } else if (servedFrom === "semantic_cache") {
      badgeText = `${latencySec}s · cached (semantic)`;
      badgeColor = "text-indigo-300 border-indigo-500/30 bg-indigo-500/10";
      tooltipText = "Semantic hit: Served from Redis vector similarity cache (≥95% cosine match).";
    }

    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className={`inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full border cursor-help ${badgeColor}`}>
              <Zap className="w-3 h-3" />
              <span>{badgeText}</span>
            </div>
          </TooltipTrigger>
          <TooltipContent className="bg-slate-900 border-slate-800 text-slate-200 text-xs max-w-xs">
            <p>{tooltipText}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6 flex flex-col max-w-6xl mx-auto font-sans">
      {/* Top Header & Scope Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span className="text-xs uppercase tracking-widest text-indigo-400 font-semibold">
              RAG Intelligence Agent
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Cited Document Q&A</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Query contracts & agreements with verified source citations & Redis caching
          </p>
        </div>

        {/* Document Scope Selector & Clear Chat */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-slate-400" />
            <Select
              value={selectedDocumentId || "all"}
              onValueChange={(val) => setSelectedDocumentId(val === "all" ? null : val)}
            >
              <SelectTrigger className="w-[240px] bg-slate-900 border-slate-800 text-xs">
                <SelectValue placeholder="Scope: Entire Corpus" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-800">
                <SelectItem value="all">Entire Corpus (All Documents)</SelectItem>
                {documents.map((doc) => (
                  <SelectItem key={doc.id} value={doc.id}>
                    <span className="truncate flex items-center gap-1.5">
                      <FileText className="w-3 h-3 text-indigo-400 shrink-0" />
                      {doc.original_filename}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={clearChat}
            disabled={messages.length === 0}
            className="text-slate-400 hover:text-slate-200 text-xs"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1" /> Clear
          </Button>
        </div>
      </div>

      {/* Main Chat Feed */}
      <div className="flex-1 my-4 rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-xl p-4 flex flex-col h-[580px] overflow-hidden">
        <ScrollArea className="flex-1 pr-4" ref={scrollRef}>
          {messages.length === 0 ? (
            <div className="h-[480px] flex flex-col items-center justify-center text-center space-y-3 text-slate-500">
              <FileQuestion className="w-12 h-12 text-slate-700" />
              <div>
                <h3 className="text-base font-semibold text-slate-300">Ask a Question About Your Documents</h3>
                <p className="text-xs text-slate-500 max-w-md mt-1">
                  Type any query below. Contractor will search across your uploaded documents, rerank source clauses, and produce verified answers with clickable citations.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6 py-2">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "assistant" && (
                    <Avatar className="w-8 h-8 border border-indigo-500/30 bg-indigo-950 shrink-0 mt-1">
                      <AvatarFallback className="bg-indigo-950 text-indigo-400">
                        <Bot className="w-4 h-4" />
                      </AvatarFallback>
                    </Avatar>
                  )}

                  <div className={`max-w-2xl space-y-2 ${msg.role === "user" ? "items-end" : "items-start"}`}>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 px-1">
                      <span className="font-semibold text-slate-400">
                        {msg.role === "user" ? "You" : "Contractor AI"}
                      </span>
                      <span>• {msg.timestamp}</span>
                      {renderLatencyBadge(msg)}
                    </div>

                    {msg.role === "user" ? (
                      <div className="p-3.5 rounded-2xl rounded-tr-sm bg-indigo-600 text-white text-sm shadow-md leading-relaxed">
                        {msg.content}
                      </div>
                    ) : msg.answerObj?.insufficient_context ? (
                      /* Visually Distinct Insufficient Context Warning Box */
                      <Card className="border-2 border-dashed border-slate-700 bg-slate-950/80 text-slate-300 shadow-lg">
                        <CardHeader className="p-4 pb-2">
                          <CardTitle className="text-xs font-bold text-amber-400 flex items-center gap-2 uppercase tracking-wider">
                            <AlertCircle className="w-4 h-4 text-amber-400" />
                            Insufficient Context
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 pt-0 space-y-2 text-xs">
                          <p className="text-slate-300 font-medium">
                            I couldn't find grounded information in your uploaded documents to reliably answer this question.
                          </p>
                          <p className="text-slate-500 text-[11px]">
                            Try broadening your query, switching document scope to "Entire Corpus", or uploading relevant contract documentation.
                          </p>
                        </CardContent>
                      </Card>
                    ) : (
                      /* Grounded Answer Box */
                      <div className="p-4 rounded-2xl rounded-tl-sm bg-slate-900 border border-slate-800 text-slate-100 text-sm space-y-3 shadow-xl leading-relaxed">
                        <p className="whitespace-pre-wrap">{msg.content}</p>

                        {/* Citation Chips */}
                        {msg.answerObj?.citations && msg.answerObj.citations.length > 0 && (
                          <div className="pt-3 border-t border-slate-800/80 space-y-1.5">
                            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                              Verified Source Citations ({msg.answerObj.citations.length}):
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {msg.answerObj.citations.map((cit, idx) => (
                                <CitationChip key={cit.chunk_id} citation={cit} index={idx} />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {msg.role === "user" && (
                    <Avatar className="w-8 h-8 border border-slate-700 bg-slate-800 shrink-0 mt-1">
                      <AvatarFallback className="bg-slate-800 text-slate-300">
                        <User className="w-4 h-4" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-3 justify-start items-center">
                  <Avatar className="w-8 h-8 border border-indigo-500/30 bg-indigo-950 shrink-0">
                    <AvatarFallback className="bg-indigo-950 text-indigo-400">
                      <Bot className="w-4 h-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="p-3.5 rounded-2xl rounded-tl-sm bg-slate-900 border border-slate-800 text-xs text-indigo-400 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Searching hybrid vector index & checking Redis query cache...
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        {/* Input Form */}
        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 pt-3 border-t border-slate-800 flex gap-2">
          <div className="flex-1 relative">
            <Textarea
              {...form.register("query")}
              placeholder="Ask a question about your uploaded contracts or agreements..."
              rows={2}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  form.handleSubmit(onSubmit)();
                }
              }}
              className="pr-10 text-xs bg-slate-950/80 border-slate-800 focus:border-indigo-500"
            />
            {form.formState.errors.query && (
              <span className="text-[10px] text-red-400 absolute left-2 -bottom-4">
                {form.formState.errors.query.message}
              </span>
            )}
          </div>

          <Button
            type="submit"
            disabled={isLoading || !form.watch("query")?.trim()}
            className="bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 px-4 self-end h-[60px]"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      </div>
    </div>
  );
}
