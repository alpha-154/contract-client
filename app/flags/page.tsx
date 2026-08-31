"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ArrowUpRight,
  Filter,
  FileText,
  Clock,
  UserCheck,
  Tag,
  AlertCircle,
  Info,
} from "lucide-react";

import { useFlagsStore } from "@/stores/flags.store";
import { Flag, FlagSeverity, FlagStatus, ReviewAction } from "@/lib/api/flags";

// Zod Schema for Flag Dismissal
const dismissalSchema = z.object({
  reason: z.string().min(1, "A non-empty dismissal reason is required."),
});

type DismissalFormValues = z.infer<typeof dismissalSchema>;

export default function FlagsDashboardPage() {
  const {
    flags,
    isLoading,
    error,
    actionError,
    fetchFlags,
    reviewFlag,
    reauditAllDocuments,
    clearActionError,
  } = useFlagsStore();

  const [activeTab, setActiveTab] = useState<string>("pending_review");
  const [severityFilter, setSeverityFilter] = useState<string>("all");

  // State for Dismiss Dialog
  const [dismissingFlag, setDismissingFlag] = useState<Flag | null>(null);
  const [isSubmittingDismissal, setIsSubmittingDismissal] = useState<boolean>(false);

  // State for Re-audit All confirmation modal
  const [showReauditModal, setShowReauditModal] = useState<boolean>(false);
  const [isReauditing, setIsReauditing] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<DismissalFormValues>({
    resolver: zodResolver(dismissalSchema),
    defaultValues: { reason: "" },
  });

  useEffect(() => {
    fetchFlags();
  }, [fetchFlags]);

  // Handler for Approve & Escalate one-click review actions
  const handleReviewAction = async (flagId: string, action: ReviewAction) => {
    try {
      await reviewFlag(flagId, action);
    } catch (err) {
      console.error(`Failed to execute review action ${action}:`, err);
    }
  };

  // Handler for Dismiss form submission
  const onDismissSubmit = async (data: DismissalFormValues) => {
    if (!dismissingFlag) return;
    setIsSubmittingDismissal(true);
    try {
      await reviewFlag(dismissingFlag.id, "dismiss", data.reason);
      setDismissingFlag(null);
      resetForm();
    } catch (err) {
      console.error("Failed to dismiss flag:", err);
    } finally {
      setIsSubmittingDismissal(false);
    }
  };

  // Handler for Re-audit All
  const handleConfirmReauditAll = async () => {
    setIsReauditing(true);
    try {
      await reauditAllDocuments();
      setShowReauditModal(false);
    } catch (err) {
      console.error("Re-audit all failed:", err);
    } finally {
      setIsReauditing(false);
    }
  };

  // Filter flags by tab status and severity filter
  const filteredFlags = flags.filter((f) => {
    if (activeTab !== "all" && f.status !== activeTab) return false;
    if (severityFilter !== "all" && f.severity !== severityFilter) return false;
    return true;
  });

  // Calculate statistics
  const totalCount = flags.length;
  const pendingCount = flags.filter((f) => f.status === "pending_review").length;
  const criticalCount = flags.filter((f) => f.severity === "critical").length;
  const approvedCount = flags.filter((f) => f.status === "approved").length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-rose-400 bg-rose-950/80 border border-rose-800/60 rounded-full flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" /> Risk-Flagging Agent
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Human-in-the-Loop Audit Dashboard
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight mt-2 text-white flex items-center gap-3">
              Compliance Risk Review &amp; Audits
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Automated rubric evaluations, evidence citations, and human-in-the-loop approval workflow.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              onClick={() => fetchFlags()}
              disabled={isLoading}
              variant="outline"
              className="bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800 hover:text-white"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
              Refresh Flags
            </Button>
            <Button
              onClick={() => setShowReauditModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-md shadow-indigo-950"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Re-audit All Documents
            </Button>
          </div>
        </div>

        {/* Global Error Alerts */}
        {error && (
          <Alert variant="destructive" className="bg-red-950/80 border-red-800 text-red-200">
            <AlertTriangle className="w-5 h-5" />
            <AlertTitle className="font-semibold">Error Loading Flags</AlertTitle>
            <AlertDescription className="text-sm text-red-300 mt-1">{error}</AlertDescription>
          </Alert>
        )}

        {actionError && (
          <Alert variant="destructive" className="bg-rose-950/90 border-rose-800 text-rose-100 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
              <div>
                <AlertTitle className="font-bold">Review Action Rollback</AlertTitle>
                <AlertDescription className="text-xs text-rose-300">{actionError}</AlertDescription>
              </div>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={clearActionError}
              className="text-rose-300 hover:text-white h-7 px-2 text-xs"
            >
              Dismiss
            </Button>
          </Alert>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Risk Flags */}
          <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                Total Risk Flags
                <ShieldAlert className="w-4 h-4 text-indigo-400" />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-3xl font-black text-white">{totalCount}</div>
              <p className="text-xs text-slate-400 mt-1">Across all uploaded contracts</p>
            </CardContent>
          </Card>

          {/* Pending Review */}
          <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                Pending Review
                <Clock className="w-4 h-4 text-amber-400" />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-3xl font-black text-amber-300">{pendingCount}</div>
              <p className="text-xs text-amber-400/80 mt-1 font-medium">Awaiting HITL decision</p>
            </CardContent>
          </Card>

          {/* Critical Risks */}
          <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                Critical Severity
                <AlertTriangle className="w-4 h-4 text-rose-400" />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-3xl font-black text-rose-400">{criticalCount}</div>
              <p className="text-xs text-rose-400/80 mt-1 font-medium">Requires immediate action</p>
            </CardContent>
          </Card>

          {/* Approved */}
          <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                Approved Flags
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-3xl font-black text-emerald-300">{approvedCount}</div>
              <p className="text-xs text-slate-400 mt-1">Confirmed policy risks</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Area */}
        <div className="space-y-6">
          <Tabs defaultValue="pending_review" onValueChange={setActiveTab}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800 pb-3">
              <TabsList className="bg-slate-900/80 border border-slate-800 p-1">
                <TabsTrigger value="pending_review" className="gap-2">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  Pending Review ({flags.filter((f) => f.status === "pending_review").length})
                </TabsTrigger>
                <TabsTrigger value="approved" className="gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Approved ({flags.filter((f) => f.status === "approved").length})
                </TabsTrigger>
                <TabsTrigger value="dismissed" className="gap-2">
                  <XCircle className="w-3.5 h-3.5 text-slate-400" />
                  Dismissed ({flags.filter((f) => f.status === "dismissed").length})
                </TabsTrigger>
                <TabsTrigger value="escalated" className="gap-2">
                  <ArrowUpRight className="w-3.5 h-3.5 text-purple-400" />
                  Escalated ({flags.filter((f) => f.status === "escalated").length})
                </TabsTrigger>
                <TabsTrigger value="all">
                  All ({totalCount})
                </TabsTrigger>
              </TabsList>

              {/* Severity Filter Dropdown */}
              <div className="flex items-center gap-2">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <label className="text-xs text-slate-400 font-medium">Severity:</label>
                <select
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-md px-3 py-1.5 focus:outline-none focus:border-indigo-500"
                >
                  <option value="all">All Severities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>

            {/* Tab Contents */}
            <TabsContent value={activeTab} className="mt-6 space-y-4">
              {isLoading && flags.length === 0 && (
                <div className="py-20 text-center text-slate-400 space-y-3">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto text-indigo-500" />
                  <p className="text-sm font-medium">Loading risk flags...</p>
                </div>
              )}

              {!isLoading && filteredFlags.length === 0 && (
                <Card className="bg-slate-900/40 border-slate-800 py-16 text-center">
                  <CardContent className="space-y-3">
                    <ShieldCheck className="w-12 h-12 mx-auto text-slate-600" />
                    <h3 className="text-base font-semibold text-slate-300">No Risk Flags Found</h3>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      {activeTab === "pending_review"
                        ? "There are no pending risk flags requiring human review."
                        : `No risk flags matching status '${activeTab}' and severity '${severityFilter}'.`}
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Render Flag Cards */}
              {filteredFlags.map((flag) => (
                <FlagCard
                  key={flag.id}
                  flag={flag}
                  onApprove={() => handleReviewAction(flag.id, "approve")}
                  onEscalate={() => handleReviewAction(flag.id, "escalate")}
                  onOpenDismiss={() => setDismissingFlag(flag)}
                />
              ))}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Dismiss Flag Dialog */}
      <Dialog open={!!dismissingFlag} onOpenChange={(open) => !open && setDismissingFlag(null)}>
        <DialogContent className="bg-slate-900 border-slate-800 text-slate-100 max-w-md">
          <form onSubmit={handleSubmit(onDismissSubmit)}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-rose-400">
                <XCircle className="w-5 h-5" /> Dismiss Risk Flag
              </DialogTitle>
              <DialogDescription className="text-slate-400 text-xs mt-1">
                Provide a mandatory reason for dismissing rule{" "}
                <span className="font-mono text-slate-200 font-semibold">{dismissingFlag?.rubric_rule_id}</span>.
              </DialogDescription>
            </DialogHeader>

            <div className="py-4 space-y-3">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1 text-xs">
                <span className="text-slate-400 font-semibold">Rule:</span>{" "}
                <span className="text-slate-200">{dismissingFlag?.rule_name}</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  Dismissal Reason <span className="text-rose-400">*</span>
                </label>
                <textarea
                  {...register("reason")}
                  rows={3}
                  placeholder="e.g. Approved by legal counsel under SOW Addendum #4"
                  className="w-full bg-slate-950 border border-slate-800 rounded-md p-2.5 text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
                />
                {errors.reason && (
                  <p className="text-[11px] text-rose-400 font-medium">{errors.reason.message}</p>
                )}
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDismissingFlag(null)}
                className="bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmittingDismissal}
                className="bg-rose-600 hover:bg-rose-500 text-white font-medium"
              >
                {isSubmittingDismissal ? (
                  <RefreshCw className="w-4 h-4 animate-spin mr-1.5" />
                ) : (
                  <XCircle className="w-4 h-4 mr-1.5" />
                )}
                Confirm Dismissal
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Re-audit All Confirmation Modal */}
      <Dialog open={showReauditModal} onOpenChange={setShowReauditModal}>
        <DialogContent className="bg-slate-900 border-slate-800 text-slate-100 max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-indigo-400">
              <RefreshCw className="w-5 h-5" /> Corpus-Wide Re-audit Confirmation
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-xs mt-1">
              Are you sure you want to re-audit all documents in your organization? This will re-run the Risk-Flagging Agent across the entire corpus in the background.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setShowReauditModal(false)}
              className="bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmReauditAll}
              disabled={isReauditing}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium"
            >
              {isReauditing ? (
                <RefreshCw className="w-4 h-4 animate-spin mr-1.5" />
              ) : (
                <RefreshCw className="w-4 h-4 mr-1.5" />
              )}
              Start Re-audit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ================================================================== */
/* Helper Component: Flag Card                                         */
/* ================================================================== */

function FlagCard({
  flag,
  onApprove,
  onEscalate,
  onOpenDismiss,
}: {
  flag: Flag;
  onApprove: () => void;
  onEscalate: () => void;
  onOpenDismiss: () => void;
}) {
  const getSeverityBadge = (severity: FlagSeverity) => {
    switch (severity) {
      case "critical":
        return <Badge className="bg-rose-950 text-rose-200 border-rose-800 uppercase font-mono text-[10px]">Critical</Badge>;
      case "high":
        return <Badge className="bg-orange-950 text-orange-200 border-orange-800 uppercase font-mono text-[10px]">High</Badge>;
      case "medium":
        return <Badge className="bg-amber-950 text-amber-200 border-amber-800 uppercase font-mono text-[10px]">Medium</Badge>;
      case "low":
        return <Badge className="bg-blue-950 text-blue-200 border-blue-800 uppercase font-mono text-[10px]">Low</Badge>;
    }
  };

  const getStatusBadge = (status: FlagStatus) => {
    switch (status) {
      case "pending_review":
        return <Badge variant="outline" className="border-amber-700 bg-amber-950/60 text-amber-300 text-xs">Pending Review</Badge>;
      case "approved":
        return <Badge variant="outline" className="border-emerald-700 bg-emerald-950/60 text-emerald-300 text-xs">Approved</Badge>;
      case "dismissed":
        return <Badge variant="outline" className="border-slate-700 bg-slate-900 text-slate-400 text-xs">Dismissed</Badge>;
      case "escalated":
        return <Badge variant="outline" className="border-purple-700 bg-purple-950/60 text-purple-300 text-xs">Escalated</Badge>;
    }
  };

  return (
    <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md hover:border-slate-700 transition-colors">
      <CardHeader className="p-4 md:p-5 border-b border-slate-800/80 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {getSeverityBadge(flag.severity)}
            {getStatusBadge(flag.status)}
            <Badge variant="outline" className="border-slate-800 bg-slate-950 text-slate-400 text-[10px] font-mono">
              Rule: {flag.rubric_rule_id}
            </Badge>
            <Badge variant="outline" className="border-slate-800 bg-slate-950 text-indigo-300 text-[10px] uppercase font-mono">
              Check: {flag.check_type}
            </Badge>
          </div>
          <CardTitle className="text-base font-bold text-white mt-1">
            {flag.rule_name}
          </CardTitle>
          <CardDescription className="text-xs text-slate-400">
            {flag.rule_description}
          </CardDescription>
        </div>

        {/* Action Controls */}
        {flag.status === "pending_review" && (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={onApprove}
              className="bg-emerald-700 hover:bg-emerald-600 text-white font-medium text-xs h-8 px-3"
            >
              <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Approve
            </Button>
            <Button
              size="sm"
              onClick={onEscalate}
              className="bg-purple-700 hover:bg-purple-600 text-white font-medium text-xs h-8 px-3"
            >
              <ArrowUpRight className="w-3.5 h-3.5 mr-1" /> Escalate
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={onOpenDismiss}
              className="bg-slate-950 border-rose-900/60 text-rose-300 hover:bg-rose-950 hover:text-rose-100 text-xs h-8 px-3"
            >
              <XCircle className="w-3.5 h-3.5 mr-1" /> Dismiss
            </Button>
          </div>
        )}
      </CardHeader>

      <CardContent className="p-4 md:p-5 space-y-4">
        {/* Model Explanation */}
        <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1 text-xs">
          <span className="font-semibold uppercase tracking-wider text-indigo-400 text-[10px] flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5" /> Model Explanation &amp; Reasoning
          </span>
          <p className="text-slate-200 leading-relaxed font-medium">
            {flag.explanation}
          </p>
        </div>

        {/* Evidence Citations or Absence Notification */}
        <div className="space-y-1.5">
          <span className="font-semibold uppercase tracking-wider text-slate-400 text-[10px]">
            Evidence &amp; Citations
          </span>
          {flag.evidence_chunk_ids && flag.evidence_chunk_ids.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {flag.evidence_chunk_ids.map((cid, idx) => (
                <span
                  key={cid}
                  className="inline-flex items-center text-xs font-mono bg-slate-950 border border-slate-800 text-cyan-300 px-2.5 py-1 rounded-md"
                >
                  <Tag className="w-3 h-3 mr-1.5 text-cyan-400" /> Evidence Chunk #{idx + 1} ({cid.substring(0, 8)}...)
                </span>
              ))}
            </div>
          ) : (
            <div className="inline-flex items-center text-xs text-amber-300 bg-amber-950/40 border border-amber-800/60 px-3 py-1.5 rounded-md">
              <AlertCircle className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
              Absence of Required Clause (No Evidence Chunks)
            </div>
          )}
        </div>

        {/* Dismissal Reason (if dismissed) */}
        {flag.status === "dismissed" && flag.dismissal_reason && (
          <div className="bg-rose-950/40 p-3 rounded-lg border border-rose-900/60 text-xs space-y-1">
            <span className="font-semibold uppercase tracking-wider text-rose-300 text-[10px]">
              Dismissal Reason (Persisted)
            </span>
            <p className="text-rose-100 italic">{flag.dismissal_reason}</p>
          </div>
        )}

        {/* Reviewed Metadata */}
        {flag.reviewed_at && (
          <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono pt-1">
            <UserCheck className="w-3.5 h-3.5 text-slate-400" />
            Reviewed on {new Date(flag.reviewed_at).toLocaleString()}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
