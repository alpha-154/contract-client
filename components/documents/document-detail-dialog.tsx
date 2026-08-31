"use client";

import { useEffect, useState } from "react";
import { Document } from "@/types/document";
import { getPreviewUrl } from "@/lib/api/documents";
import { useDocumentsStore } from "@/stores/documents.store";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, RefreshCw, Calendar, FileText, CheckCircle2, XCircle, Eye } from "lucide-react";

interface DocumentDetailDialogProps {
  document: Document | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DocumentDetailDialog({ document, open, onOpenChange }: DocumentDetailDialogProps) {
  const { reprocess } = useDocumentsStore();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loadingPreview, setLoadingPreview] = useState<boolean>(false);
  const [reprocessing, setReprocessing] = useState<boolean>(false);

  useEffect(() => {
    if (document && open) {
      setLoadingPreview(true);
      getPreviewUrl(document.id)
        .then((url) => setPreviewUrl(url))
        .catch(() => setPreviewUrl(null))
        .finally(() => setLoadingPreview(false));
    } else {
      setPreviewUrl(null);
    }
  }, [document, open]);

  if (!document) return null;

  const handleReprocess = async () => {
    setReprocessing(true);
    try {
      await reprocess(document.id);
      onOpenChange(false);
    } finally {
      setReprocessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "processed":
        return <Badge variant="success"><CheckCircle2 className="w-3 h-3 mr-1 inline" /> Processed</Badge>;
      case "processing":
        return <Badge variant="secondary"><RefreshCw className="w-3 h-3 mr-1 animate-spin inline" /> Processing</Badge>;
      case "uploaded":
        return <Badge variant="outline">Uploaded</Badge>;
      case "failed":
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1 inline" /> Failed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl bg-slate-900 border-slate-800 text-slate-100 p-6 space-y-6">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-400" />
              <DialogTitle className="text-xl font-bold truncate max-w-lg">{document.original_filename}</DialogTitle>
            </div>
            {getStatusBadge(document.status)}
          </div>
          <DialogDescription className="text-xs text-slate-400">
            Storage Key: {document.storage_key}
          </DialogDescription>
        </DialogHeader>

        {/* Type Mismatch Warning Banner */}
        {document.type_mismatch && document.detected_document_type && (
          <Alert className="border-amber-500/40 bg-amber-500/10 text-amber-200">
            <AlertTriangle className="h-5 w-5 text-amber-400" />
            <div className="ml-2 space-y-1">
              <AlertTitle className="font-bold">Document Category Mismatch Detected</AlertTitle>
              <AlertDescription className="text-xs text-amber-300/90">
                This document looks like a <strong className="uppercase underline text-white">{document.detected_document_type}</strong>, but was uploaded as <strong className="uppercase">{document.declared_document_type}</strong>.
              </AlertDescription>
              <div className="flex items-center gap-3 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleReprocess}
                  disabled={reprocessing}
                  className="bg-amber-500/20 border-amber-500/40 text-amber-100 hover:bg-amber-500/30 text-xs"
                >
                  <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${reprocessing ? "animate-spin" : ""}`} />
                  Reprocess as {document.detected_document_type}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onOpenChange(false)}
                  className="text-xs text-amber-300 hover:text-white hover:bg-amber-500/10"
                >
                  Keep as-is
                </Button>
              </div>
            </div>
          </Alert>
        )}

        {/* Extracted Metadata Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-lg bg-slate-950/60 border border-slate-800 text-xs">
          <div>
            <span className="text-slate-500 font-semibold block">Declared Category</span>
            <span className="text-slate-200 font-medium capitalize">{document.declared_document_type}</span>
          </div>

          <div>
            <span className="text-slate-500 font-semibold block">Detected Category</span>
            <span className="text-slate-200 font-medium capitalize">{document.detected_document_type || "N/A"}</span>
          </div>

          <div>
            <span className="text-slate-500 font-semibold block">Effective Date</span>
            <span className="text-slate-200 font-medium flex items-center gap-1">
              <Calendar className="w-3 h-3 text-indigo-400" />
              {document.effective_date || "N/A"}
            </span>
          </div>

          <div>
            <span className="text-slate-500 font-semibold block">Expiration Date</span>
            <span className="text-slate-200 font-medium flex items-center gap-1">
              <Calendar className="w-3 h-3 text-red-400" />
              {document.expiration_date || "N/A"}
            </span>
          </div>
        </div>

        {/* Re-audit Document Action Bar */}
        <div className="flex items-center justify-between bg-slate-950/40 p-3 rounded-lg border border-slate-800">
          <div className="text-xs text-slate-400">
            Re-run the Risk-Flagging Agent audit against rubric rules for this document.
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              try {
                const { reauditDocument } = await import("@/lib/api/flags");
                await reauditDocument(document.id);
                alert("Re-audit enqueued successfully for this document!");
              } catch (err) {
                alert("Failed to enqueue re-audit.");
              }
            }}
            className="bg-indigo-950/60 border-indigo-800/80 text-indigo-200 hover:bg-indigo-900 text-xs font-medium"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Re-audit Document
          </Button>
        </div>

        {/* Inline PDF / File Preview */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-indigo-400" /> Inline Document Preview
            </span>
          </div>

          <div className="w-full h-96 rounded-xl border border-slate-800 bg-slate-950/80 overflow-hidden relative">
            {loadingPreview ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 space-y-3">
                <Skeleton className="h-full w-full bg-slate-900" />
              </div>
            ) : previewUrl ? (
              <iframe
                src={previewUrl}
                className="w-full h-full border-none"
                title={`Preview of ${document.original_filename}`}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 text-xs">
                Preview unavailable for this file format.
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
