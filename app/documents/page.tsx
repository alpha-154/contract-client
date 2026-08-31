"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDocumentsStore } from "@/stores/documents.store";
import { useDigestsStore } from "@/stores/digests.store";
import { Document } from "@/types/document";
import { DeadlineAlert } from "@/types/digest";
import { UploadForm } from "@/components/documents/upload-form";
import { DocumentDetailDialog } from "@/components/documents/document-detail-dialog";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import {
  FileText,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Eye,
  ArrowRight,
  Bell,
  Calendar,
} from "lucide-react";

export default function DocumentsPage() {
  const router = useRouter();
  const { documents, fetchDocuments, startPolling, stopPolling, isLoading } = useDocumentsStore();
  const { upcomingDeadlines, fetchUpcomingDeadlines } = useDigestsStore();

  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [detailOpen, setDetailOpen] = useState<boolean>(false);

  useEffect(() => {
    fetchDocuments();
    fetchUpcomingDeadlines(30);
    startPolling();
    return () => {
      stopPolling();
    };
  }, [fetchDocuments, fetchUpcomingDeadlines, startPolling, stopPolling]);

  const handleRowClick = (doc: Document) => {
    setSelectedDoc(doc);
    setDetailOpen(true);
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

  const urgentCount = upcomingDeadlines.filter((d: DeadlineAlert) => d.days_remaining < 14).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 space-y-8 max-w-7xl mx-auto font-sans">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
            <span className="text-xs uppercase tracking-widest text-indigo-400 font-semibold">Document Intelligence</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Document Ingestion &amp; Management</h1>
          <p className="text-sm text-slate-400 mt-1">Upload, chunk, extract metadata, and monitor document risk flags</p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            fetchDocuments();
            fetchUpcomingDeadlines(30);
          }}
          disabled={isLoading}
          className="border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-slate-200 self-start md:self-auto"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
          Refresh List
        </Button>
      </div>

      {/* Proactive Deadline Summary Widget */}
      <Card className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border-indigo-900/40 shadow-xl">
        <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start md:items-center gap-3.5">
            <div className="p-2.5 rounded-lg bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 shrink-0 mt-0.5 md:mt-0">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Proactive Deadline Alert</h3>
                {urgentCount > 0 && (
                  <Badge variant="destructive" className="bg-rose-950 text-rose-300 border-rose-800 text-[10px] uppercase font-mono animate-pulse">
                    {urgentCount} Urgent (&lt;14d)
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {upcomingDeadlines.length === 0
                  ? "No contract renewals or expirations due in the next 30 days."
                  : `${upcomingDeadlines.length} upcoming contract deadline(s) detected in the 30-day monitoring window.`}
              </p>
            </div>
          </div>

          <Button
            size="sm"
            onClick={() => router.push("/deadlines")}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shrink-0 shadow-md shadow-indigo-950"
          >
            View Deadlines Dashboard
            <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Button>
        </CardContent>
      </Card>

      {/* Upload Form */}
      <UploadForm />

      {/* Document Table List */}
      <Card className="bg-slate-900/70 border-slate-800 backdrop-blur-xl shadow-2xl">
        <CardHeader>
          <CardTitle className="text-lg text-slate-100 flex items-center justify-between">
            <span>Ingested Documents ({documents.length})</span>
          </CardTitle>
          <CardDescription className="text-xs text-slate-400">
            Tenant-scoped documents &amp; vector chunking status
          </CardDescription>
        </CardHeader>

        <CardContent>
          {documents.length === 0 ? (
            <div className="p-12 text-center text-slate-500 space-y-2">
              <FileText className="w-10 h-10 mx-auto text-slate-700" />
              <p className="text-sm font-medium">No documents ingested yet.</p>
              <p className="text-xs text-slate-600">Select a category above and upload a PDF or DOCX file to get started.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Filename</TableHead>
                  <TableHead>Declared Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Detected Type / Mismatch</TableHead>
                  <TableHead>Effective Date</TableHead>
                  <TableHead>Expiration Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documents.map((doc) => (
                  <TableRow
                    key={doc.id}
                    onClick={() => handleRowClick(doc)}
                    className="cursor-pointer hover:bg-slate-800/60"
                  >
                    <TableCell className="font-semibold text-slate-200 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                      <span className="truncate max-w-xs">{doc.original_filename}</span>
                    </TableCell>

                    <TableCell className="capitalize text-slate-300">
                      {doc.declared_document_type}
                    </TableCell>

                    <TableCell>{getStatusBadge(doc.status)}</TableCell>

                    <TableCell>
                      {doc.type_mismatch ? (
                        <Badge variant="destructive" className="bg-amber-500/20 text-amber-300 border-amber-500/40 text-xs">
                          <AlertTriangle className="w-3 h-3 mr-1 inline" />
                          Mismatch ({doc.detected_document_type})
                        </Badge>
                      ) : (
                        <span className="text-xs text-slate-400 capitalize">{doc.detected_document_type || "Matching"}</span>
                      )}
                    </TableCell>

                    <TableCell className="text-xs text-slate-300">
                      {doc.effective_date || "—"}
                    </TableCell>

                    <TableCell className="text-xs text-slate-300">
                      {doc.expiration_date || "—"}
                    </TableCell>

                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRowClick(doc);
                        }}
                        className="text-xs text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" /> View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Detail & Preview Dialog */}
      <DocumentDetailDialog
        document={selectedDoc}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </div>
  );
}
