"use client";

import { CitationRef } from "@/types/query";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { FileText, ExternalLink } from "lucide-react";

interface CitationChipProps {
  citation: CitationRef;
  index: number;
}

export function CitationChip({ citation, index }: CitationChipProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Badge
          variant="outline"
          className="inline-flex items-center gap-1 cursor-pointer bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border-indigo-500/30 text-xs font-semibold px-2 py-0.5 transition-all select-none"
        >
          <span className="text-[10px]">[{index + 1}]</span>
          <span className="truncate max-w-[120px]">{citation.section_label || "Source"}</span>
          <ExternalLink className="w-2.5 h-2.5 ml-0.5 opacity-70" />
        </Badge>
      </PopoverTrigger>

      <PopoverContent className="w-96 bg-slate-900 border-slate-800 text-slate-100 p-4 space-y-3 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="font-bold text-xs flex items-center gap-1.5 text-indigo-400">
            <FileText className="w-3.5 h-3.5" />
            {citation.section_label || "Document Section"}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-slate-500">
            Chunk #{index + 1}
          </span>
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold text-slate-400 block uppercase">
            Full Extracted Chunk Text:
          </span>
          <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800/80 text-xs text-slate-300 max-h-56 overflow-y-auto leading-relaxed font-mono whitespace-pre-wrap">
            {citation.full_text}
          </div>
        </div>

        <div className="text-[10px] text-slate-500 truncate">
          Chunk ID: {citation.chunk_id}
        </div>
      </PopoverContent>
    </Popover>
  );
}
