"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useDocumentsStore } from "@/stores/documents.store";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2, Sparkles } from "lucide-react";

const uploadSchema = z.object({
  documentType: z.enum([
    "contract",
    "vendor_agreement",
    "purchase_order",
    "legal_document",
    "general",
  ]),
});

type UploadFormValues = z.infer<typeof uploadSchema>;

const DOCUMENT_TYPES = [
  { id: "contract", label: "Contract", desc: "Service, Master, or NDAs" },
  { id: "vendor_agreement", label: "Vendor Agreement", desc: "SLA, Supplier terms" },
  { id: "purchase_order", label: "Purchase Order", desc: "PO line items & terms" },
  { id: "legal_document", label: "Legal Document", desc: "Court filings, deeds" },
  { id: "general", label: "General", desc: "Miscellaneous business documents" },
];

export function UploadForm() {
  const { uploadFiles, uploadQueue, isLoading } = useDocumentsStore();
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);

  const form = useForm<UploadFormValues>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      documentType: "contract",
    },
  });

  const selectedType = form.watch("documentType");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    if (!e.target.files || e.target.files.length === 0) {
      setSelectedFiles([]);
      return;
    }

    const filesArray = Array.from(e.target.files);
    // Validate file extension / type (PDF / DOCX)
    const validFiles = filesArray.filter((file) => {
      const ext = file.name.split(".").pop()?.toLowerCase();
      return ext === "pdf" || ext === "docx";
    });

    if (validFiles.length !== filesArray.length) {
      setFileError("Some files were skipped. Only PDF and DOCX documents are supported.");
    }

    setSelectedFiles(validFiles);
  };

  const handleFormSubmit = async (values: UploadFormValues) => {
    if (!selectedFiles.length) {
      setFileError("Please select at least one document to upload.");
      return;
    }

    await uploadFiles(selectedFiles, values.documentType);
    setSelectedFiles([]);
  };

  return (
    <Card className="bg-slate-900/70 border-slate-800 backdrop-blur-xl shadow-2xl">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-400" />
          <CardTitle className="text-xl">Ingest Business Documents</CardTitle>
        </div>
        <CardDescription className="text-xs text-slate-400">
          Upload PDFs/DOCX for AI extraction, domain chunking, vector indexing & risk monitoring.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
          {/* Document Type Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-slate-200">1. Select Document Category</Label>
            <RadioGroup
              value={selectedType}
              onValueChange={(val) => form.setValue("documentType", val as any)}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3"
            >
              {DOCUMENT_TYPES.map((type) => (
                <div
                  key={type.id}
                  onClick={() => form.setValue("documentType", type.id as any)}
                  className={`flex items-start space-x-3 p-3.5 rounded-lg border cursor-pointer transition-all ${
                    selectedType === type.id
                      ? "border-indigo-500 bg-indigo-500/10 text-white shadow-md shadow-indigo-500/10"
                      : "border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <RadioGroupItem value={type.id} id={type.id} className="mt-0.5" />
                  <div className="space-y-0.5">
                    <Label htmlFor={type.id} className="font-semibold cursor-pointer text-slate-200 text-sm block">
                      {type.label}
                    </Label>
                    <span className="text-xs text-slate-400 block">{type.desc}</span>
                  </div>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Bulk File Selection Area */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-slate-200">2. Upload Documents (PDF / DOCX)</Label>

            <div className="border-2 border-dashed border-slate-800 hover:border-indigo-500/50 transition-all rounded-xl p-6 flex flex-col items-center justify-center text-center bg-slate-950/50 relative">
              <UploadCloud className="w-10 h-10 text-indigo-400 mb-2" />
              <p className="text-sm font-medium text-slate-200">Drag & drop files or click to browse</p>
              <p className="text-xs text-slate-500 mt-1">Supports PDF & DOCX up to 50MB (Bulk selection enabled)</p>

              <input
                type="file"
                multiple
                accept=".pdf,.docx"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>

            {fileError && (
              <Alert variant="destructive" className="py-2">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-xs">{fileError}</AlertDescription>
              </Alert>
            )}

            {selectedFiles.length > 0 && (
              <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-xs space-y-1">
                <span className="font-semibold text-slate-300 block mb-1">
                  Selected Files ({selectedFiles.length}):
                </span>
                {selectedFiles.map((f, idx) => (
                  <div key={idx} className="flex items-center justify-between text-slate-400 py-0.5">
                    <span className="truncate max-w-xs flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-indigo-400" />
                      {f.name}
                    </span>
                    <span className="text-slate-500">{(f.size / 1024 / 1024).toFixed(2)} MB</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Button
            type="submit"
            disabled={isLoading || selectedFiles.length === 0}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 font-semibold py-2.5 transition-all"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Uploading & Processing...
              </>
            ) : (
              `Start Ingestion (${selectedFiles.length} files)`
            )}
          </Button>
        </form>

        {/* Upload Progress Queue */}
        {uploadQueue.length > 0 && (
          <div className="border-t border-slate-800/80 pt-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Upload & Ingestion Queue</h4>
            <div className="space-y-2">
              {uploadQueue.map((task) => (
                <div key={task.id} className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-200 truncate max-w-xs flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-indigo-400" />
                      {task.file.name}
                    </span>
                    <span className="capitalize font-semibold text-slate-400 flex items-center gap-1">
                      {task.status === "uploading" && <Loader2 className="w-3 h-3 animate-spin text-indigo-400" />}
                      {task.status === "success" && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                      {task.status === "error" && <AlertCircle className="w-3 h-3 text-red-400" />}
                      {task.status} ({task.progress}%)
                    </span>
                  </div>
                  <Progress value={task.progress} className="h-1.5" />
                  {task.error && <span className="text-red-400 text-xs block">{task.error}</span>}
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
