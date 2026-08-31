"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Gauge,
  Sparkles,
  BookOpen,
  ShieldCheck,
  Search,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  DollarSign,
  Timer,
  Zap,
  Activity,
  BarChart3,
  Eye,
} from "lucide-react";

/* ================================================================== */
/* TypeScript Interfaces                                               */
/* ================================================================== */

interface MetricsSummary {
  cost: { today_usd: number; week_usd: number };
  latency: { p50_ms: number; p95_ms: number };
  cache: {
    hit_rate_pct: number;
    exact_hits: number;
    semantic_hits: number;
    misses: number;
  };
  queries: { total_today: number; total_week: number };
  tokens: { prompt_tokens_week: number; completion_tokens_week: number };
  eval: { pass_rate: number | null };
  langsmith_project: string;
  langsmith_dashboard_url: string;
  generated_at: string;
}

interface EvalCaseResult {
  case_id: string;
  category: string;
  query: string;
  expected_answer_summary: string;
  generated_answer: string;
  recall_at_k: number;
  faithfulness_score: number;
  citation_score: number;
  status: "pass" | "fail";
  insufficient_context: boolean;
  judge_reasoning: string;
  citation_reasoning: string;
  latency_ms: number;
}

interface RegressedCase {
  case_id: string;
  reason: string;
  query?: string;
}

interface EvalReport {
  version: string;
  timestamp: string;
  aggregate: {
    total_cases: number;
    passed_cases: number;
    failed_cases: number;
    recall_at_k: number;
    avg_faithfulness: number;
    citation_accuracy: number;
    refusal_correctness: number;
  };
  cases: EvalCaseResult[];
  regression_comparison?: {
    regressions_detected: boolean;
    regressed_cases_count: number;
    regressed_cases: RegressedCase[];
    aggregate_regressions: string[];
  };
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

/* ================================================================== */
/* Main Internal Dashboard Page                                        */
/* ================================================================== */

export default function InternalDashboardPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Global Header */}
        <div className="border-b border-slate-800 pb-6">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-400 bg-indigo-950/80 border border-indigo-800/60 rounded-full">
              Internal Ops
            </span>
            <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 border border-emerald-800/60 rounded-full">
              Contractor Platform
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mt-3 text-white">
            Internal Dashboard
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Observability metrics, cost tracking, performance analysis, and RAG
            evaluation benchmarks.
          </p>
        </div>

        {/* Tabbed Interface */}
        <Tabs defaultValue="metrics">
          <TabsList className="bg-slate-900/80 border border-slate-800 p-1">
            <TabsTrigger value="metrics" className="gap-2">
              <Activity className="w-4 h-4" />
              Metrics &amp; Observability
            </TabsTrigger>
            <TabsTrigger value="eval" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              RAG Evaluation &amp; CI Gate
            </TabsTrigger>
          </TabsList>

          <TabsContent value="metrics">
            <MetricsTab />
          </TabsContent>

          <TabsContent value="eval">
            <EvalTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Tab 1: Metrics & Observability Overview                             */
/* ================================================================== */

function MetricsTab() {
  const [metrics, setMetrics] = useState<MetricsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get<MetricsSummary>(
        `${API_BASE_URL}/internal/metrics/summary`
      );
      setMetrics(res.data);
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "Could not load metrics. Ensure backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  return (
    <div className="space-y-6 mt-4">
      {/* Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-mono">
            {metrics?.generated_at
              ? `Updated: ${new Date(metrics.generated_at).toLocaleString()}`
              : "Loading..."}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={fetchMetrics}
            disabled={loading}
            variant="outline"
            className="bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800 hover:text-white"
          >
            <RefreshCw
              className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`}
            />
            Refresh Metrics
          </Button>
          {metrics?.langsmith_dashboard_url && (
            <a
              href={metrics.langsmith_dashboard_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center text-xs font-medium text-violet-400 hover:text-violet-300 bg-violet-950/40 px-4 py-2 rounded-md border border-violet-800/60 transition-colors"
            >
              <Eye className="w-4 h-4 mr-2" />
              View Detailed Traces in LangSmith
              <ExternalLink className="w-3 h-3 ml-2" />
            </a>
          )}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <Alert
          variant="destructive"
          className="bg-red-950/80 border-red-800 text-red-200"
        >
          <AlertTriangle className="w-5 h-5" />
          <AlertTitle className="font-semibold">
            Failed to Load Metrics
          </AlertTitle>
          <AlertDescription className="text-sm text-red-300 mt-1">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {/* Loading State */}
      {loading && !metrics && (
        <div className="py-20 text-center text-slate-400 space-y-3">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-indigo-500" />
          <p className="text-sm font-medium">Loading observability metrics...</p>
        </div>
      )}

      {metrics && (
        <>
          {/* Stat Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Cost Today */}
            <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md hover:shadow-lg transition-shadow">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  Cost Today
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-black text-emerald-300">
                  ${metrics.cost.today_usd.toFixed(4)}
                </div>
                <p className="text-xs text-slate-400 mt-1 font-mono">
                  Week: ${metrics.cost.week_usd.toFixed(4)}
                </p>
              </CardContent>
            </Card>

            {/* Latency P50 / P95 */}
            <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md hover:shadow-lg transition-shadow">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  Latency P50 / P95
                  <Timer className="w-4 h-4 text-cyan-400" />
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-cyan-300">
                    {metrics.latency.p50_ms}ms
                  </span>
                  <span className="text-sm font-semibold text-slate-400">/</span>
                  <span className="text-lg font-bold text-amber-300">
                    {metrics.latency.p95_ms}ms
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  P50 (median) / P95 (tail)
                </p>
              </CardContent>
            </Card>

            {/* Cache Hit Rate */}
            <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md hover:shadow-lg transition-shadow">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  Cache Hit Rate
                  <Zap className="w-4 h-4 text-amber-400" />
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-black text-amber-300">
                  {metrics.cache.hit_rate_pct}%
                </div>
                <Progress
                  value={metrics.cache.hit_rate_pct}
                  className="h-1.5 mt-2 bg-slate-800"
                />
                <p className="text-xs text-slate-400 mt-2 font-mono">
                  Exact: {metrics.cache.exact_hits} | Semantic:{" "}
                  {metrics.cache.semantic_hits} | Miss: {metrics.cache.misses}
                </p>
              </CardContent>
            </Card>

            {/* Total Queries */}
            <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md hover:shadow-lg transition-shadow">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  Total Queries
                  <Activity className="w-4 h-4 text-indigo-400" />
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-black text-indigo-300">
                  {metrics.queries.total_today}
                </div>
                <p className="text-xs text-slate-400 mt-1 font-mono">
                  This Week: {metrics.queries.total_week}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Secondary Stats Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Token Usage */}
            <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Token Usage (This Week)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Prompt Tokens</span>
                  <span className="font-mono text-slate-200">
                    {metrics.tokens.prompt_tokens_week.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Completion Tokens</span>
                  <span className="font-mono text-slate-200">
                    {metrics.tokens.completion_tokens_week.toLocaleString()}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Eval Pass Rate */}
            <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  RAG Eval Pass Rate
                  <Gauge className="w-4 h-4 text-purple-400" />
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-black text-purple-300">
                  {metrics.eval.pass_rate !== null
                    ? `${metrics.eval.pass_rate}%`
                    : "N/A"}
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  From latest golden dataset eval
                </p>
              </CardContent>
            </Card>

            {/* LangSmith Project Info */}
            <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  LangSmith Project
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="font-mono text-sm text-violet-300 font-bold">
                  {metrics.langsmith_project}
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  All traces are tagged with this project name for env
                  separation.
                </p>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

/* ================================================================== */
/* Tab 2: RAG Evaluation Suite & CI Regression Gate                     */
/* ================================================================== */

function EvalTab() {
  const [report, setReport] = useState<EvalReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [expandedCaseId, setExpandedCaseId] = useState<string | null>(null);

  const fetchReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get<EvalReport>(
        `${API_BASE_URL}/internal/eval/latest-report`
      );
      setReport(response.data);
    } catch (err: any) {
      console.error("Failed to fetch evaluation report:", err);
      setError(
        err.response?.data?.detail ||
          "Could not load evaluation report. Ensure backend API is running and 'make eval' has been run."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const isRegressed =
    report?.regression_comparison?.regressions_detected || false;
  const regressedCasesMap = new Set(
    report?.regression_comparison?.regressed_cases?.map((r) => r.case_id) || []
  );

  const filteredCases = (report?.cases || []).filter((item) => {
    const isCaseRegressed = regressedCasesMap.has(item.case_id);
    if (statusFilter === "pass" && item.status !== "pass") return false;
    if (statusFilter === "fail" && item.status !== "fail") return false;
    if (statusFilter === "regressed" && !isCaseRegressed) return false;
    if (categoryFilter !== "all" && item.category !== categoryFilter)
      return false;
    return true;
  });

  const categories = Array.from(
    new Set((report?.cases || []).map((c) => c.category))
  );

  return (
    <div className="space-y-6 mt-4">
      {/* Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <span className="text-xs text-slate-400 font-mono">
          {report?.timestamp
            ? `Last Run: ${new Date(report.timestamp).toLocaleString()}`
            : "Evaluation Dashboard"}
        </span>
        <div className="flex items-center gap-3">
          <Button
            onClick={fetchReport}
            disabled={loading}
            variant="outline"
            className="bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800 hover:text-white"
          >
            <RefreshCw
              className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`}
            />
            Refresh Report
          </Button>
          <a
            href={`${API_BASE_URL}/internal/eval/latest-report`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center text-xs font-medium text-indigo-400 hover:text-indigo-300 bg-slate-900 px-3 py-2 rounded-md border border-slate-800"
          >
            Raw JSON <ExternalLink className="w-3 h-3 ml-1.5" />
          </a>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <Alert
          variant="destructive"
          className="bg-red-950/80 border-red-800 text-red-200"
        >
          <AlertTriangle className="w-5 h-5" />
          <AlertTitle className="font-semibold">
            Failed to Load Report
          </AlertTitle>
          <AlertDescription className="text-sm text-red-300 mt-1">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {/* Regression Warning Banner */}
      {isRegressed && (
        <Alert className="bg-rose-950/90 border-rose-800 text-rose-100 shadow-lg shadow-rose-950/50 animate-pulse">
          <AlertTriangle className="w-5 h-5 text-rose-400" />
          <AlertTitle className="font-bold text-rose-200 text-base">
            CRITICAL: CI Regression Gate Triggered!
          </AlertTitle>
          <AlertDescription className="text-sm text-rose-300 mt-1">
            <p>
              The latest evaluation suite detected metric or case-level
              regressions compared to the checked-in baseline report. PR merges
              will be blocked until resolved.
            </p>
            {report?.regression_comparison?.regressed_cases && (
              <ul className="mt-2 space-y-1 list-disc list-inside text-xs font-mono">
                {report.regression_comparison.regressed_cases.map((rc) => (
                  <li key={rc.case_id}>
                    <span className="font-bold text-rose-200">
                      {rc.case_id}:
                    </span>{" "}
                    {rc.reason}
                  </li>
                ))}
              </ul>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* Loading State */}
      {loading && !report && (
        <div className="py-20 text-center text-slate-400 space-y-3">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-indigo-500" />
          <p className="text-sm font-medium">
            Fetching evaluation benchmarks...
          </p>
        </div>
      )}

      {report && (
        <>
          {/* Aggregate Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Overall Pass Rate */}
            <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  Test Pass Rate
                  <Gauge className="w-4 h-4 text-indigo-400" />
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-black text-white">
                  {report.aggregate.passed_cases} /{" "}
                  {report.aggregate.total_cases}
                </div>
                <Progress
                  value={
                    (report.aggregate.passed_cases /
                      report.aggregate.total_cases) *
                    100
                  }
                  className="h-1.5 mt-2 bg-slate-800"
                />
                <p className="text-xs text-slate-400 mt-2 font-mono">
                  {(
                    (report.aggregate.passed_cases /
                      report.aggregate.total_cases) *
                    100
                  ).toFixed(1)}
                  % Passing
                </p>
              </CardContent>
            </Card>

            {/* Recall@K */}
            <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  Recall@K Retrieval
                  <Search className="w-4 h-4 text-cyan-400" />
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-black text-cyan-300">
                  {(report.aggregate.recall_at_k * 100).toFixed(1)}%
                </div>
                <Progress
                  value={report.aggregate.recall_at_k * 100}
                  className="h-1.5 mt-2 bg-slate-800"
                />
                <p className="text-xs text-slate-400 mt-2">
                  Target: &ge; 80% Recall
                </p>
              </CardContent>
            </Card>

            {/* Faithfulness Score */}
            <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  LLM-as-Judge Faithfulness
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-black text-emerald-300">
                  {(report.aggregate.avg_faithfulness * 100).toFixed(1)}%
                </div>
                <Progress
                  value={report.aggregate.avg_faithfulness * 100}
                  className="h-1.5 mt-2 bg-slate-800"
                />
                <p className="text-xs text-slate-400 mt-2">
                  Zero Hallucination
                </p>
              </CardContent>
            </Card>

            {/* Citation Accuracy */}
            <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  Citation Accuracy
                  <BookOpen className="w-4 h-4 text-amber-400" />
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-black text-amber-300">
                  {(report.aggregate.citation_accuracy * 100).toFixed(1)}%
                </div>
                <Progress
                  value={report.aggregate.citation_accuracy * 100}
                  className="h-1.5 mt-2 bg-slate-800"
                />
                <p className="text-xs text-slate-400 mt-2">Source Grounding</p>
              </CardContent>
            </Card>

            {/* Refusal Correctness */}
            <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  Refusal Accuracy
                  <ShieldCheck className="w-4 h-4 text-purple-400" />
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-black text-purple-300">
                  {(report.aggregate.refusal_correctness * 100).toFixed(1)}%
                </div>
                <Progress
                  value={report.aggregate.refusal_correctness * 100}
                  className="h-1.5 mt-2 bg-slate-800"
                />
                <p className="text-xs text-slate-400 mt-2">
                  Out-of-Domain Guardrail
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Filter Controls & Case Table */}
          <Card className="bg-slate-900 border-slate-800 shadow-xl">
            <CardHeader className="border-b border-slate-800 p-4 md:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
                  Golden Dataset Benchmark Cases
                  <Badge
                    variant="outline"
                    className="border-slate-700 text-slate-400 font-mono"
                  >
                    {filteredCases.length} Cases
                  </Badge>
                </CardTitle>
                <CardDescription className="text-slate-400 text-xs mt-1">
                  Detailed per-case evaluation scores, Recall@K metrics, and
                  reasoning trace.
                </CardDescription>
              </div>

              {/* Filter Dropdowns */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-xs text-slate-400 font-medium">
                    Status:
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-md px-3 py-1.5 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="all">All Statuses</option>
                    <option value="pass">Pass Only</option>
                    <option value="fail">Fail Only</option>
                    <option value="regressed">Regressed Only</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-xs text-slate-400 font-medium">
                    Category:
                  </label>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-md px-3 py-1.5 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="all">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-950/60 border-b border-slate-800">
                  <TableRow className="hover:bg-transparent border-slate-800">
                    <TableHead className="text-slate-400 font-medium text-xs w-[180px]">
                      Case ID
                    </TableHead>
                    <TableHead className="text-slate-400 font-medium text-xs">
                      Category
                    </TableHead>
                    <TableHead className="text-slate-400 font-medium text-xs">
                      Query
                    </TableHead>
                    <TableHead className="text-slate-400 font-medium text-xs text-center">
                      Recall@K
                    </TableHead>
                    <TableHead className="text-slate-400 font-medium text-xs text-center">
                      Faithfulness
                    </TableHead>
                    <TableHead className="text-slate-400 font-medium text-xs text-center">
                      Citations
                    </TableHead>
                    <TableHead className="text-slate-400 font-medium text-xs text-center">
                      Status
                    </TableHead>
                    <TableHead className="text-slate-400 font-medium text-xs text-right">
                      Details
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody className="divide-y divide-slate-800/60">
                  {filteredCases.map((c) => {
                    const isCaseRegressed = regressedCasesMap.has(c.case_id);
                    const isExpanded = expandedCaseId === c.case_id;

                    return (
                      <React.Fragment key={c.case_id}>
                        <TableRow
                          className={`transition-colors border-slate-800/60 ${
                            isCaseRegressed
                              ? "bg-rose-950/20 hover:bg-rose-950/30"
                              : "hover:bg-slate-800/40"
                          }`}
                        >
                          <TableCell className="font-mono text-xs font-semibold text-slate-200">
                            {c.case_id}
                          </TableCell>

                          <TableCell>
                            <Badge
                              variant="outline"
                              className="text-[10px] uppercase font-mono border-slate-700 bg-slate-950 text-indigo-300"
                            >
                              {c.category}
                            </Badge>
                          </TableCell>

                          <TableCell className="text-xs text-slate-300 font-medium max-w-[280px] truncate">
                            {c.query}
                          </TableCell>

                          <TableCell className="text-center font-mono text-xs">
                            <span
                              className={
                                c.recall_at_k >= 0.8
                                  ? "text-cyan-400 font-bold"
                                  : c.recall_at_k > 0
                                  ? "text-amber-400 font-bold"
                                  : "text-slate-500"
                              }
                            >
                              {(c.recall_at_k * 100).toFixed(0)}%
                            </span>
                          </TableCell>

                          <TableCell className="text-center font-mono text-xs">
                            <span
                              className={
                                c.faithfulness_score >= 0.8
                                  ? "text-emerald-400 font-bold"
                                  : "text-rose-400 font-bold"
                              }
                            >
                              {(c.faithfulness_score * 100).toFixed(0)}%
                            </span>
                          </TableCell>

                          <TableCell className="text-center font-mono text-xs">
                            <span
                              className={
                                c.citation_score >= 0.8
                                  ? "text-amber-400 font-bold"
                                  : "text-rose-400 font-bold"
                              }
                            >
                              {(c.citation_score * 100).toFixed(0)}%
                            </span>
                          </TableCell>

                          <TableCell className="text-center">
                            {isCaseRegressed ? (
                              <Badge className="bg-rose-900 text-rose-100 border-rose-700 flex items-center gap-1 mx-auto w-fit">
                                <AlertTriangle className="w-3 h-3" /> Regressed
                              </Badge>
                            ) : c.status === "pass" ? (
                              <Badge className="bg-emerald-950 text-emerald-300 border-emerald-800 flex items-center gap-1 mx-auto w-fit">
                                <CheckCircle2 className="w-3 h-3" /> Pass
                              </Badge>
                            ) : (
                              <Badge className="bg-red-950 text-red-300 border-red-800 flex items-center gap-1 mx-auto w-fit">
                                <XCircle className="w-3 h-3" /> Fail
                              </Badge>
                            )}
                          </TableCell>

                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                setExpandedCaseId(
                                  isExpanded ? null : c.case_id
                                )
                              }
                              className="h-7 px-2 text-slate-400 hover:text-white"
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )}
                            </Button>
                          </TableCell>
                        </TableRow>

                        {/* Expanded Details Row */}
                        {isExpanded && (
                          <TableRow className="bg-slate-950/80 border-b border-slate-800">
                            <TableCell
                              colSpan={8}
                              className="p-4 md:p-6 space-y-4"
                            >
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                {/* Expected Summary */}
                                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-1">
                                  <span className="font-semibold uppercase tracking-wider text-slate-400 text-[10px]">
                                    Expected Answer Summary
                                  </span>
                                  <p className="text-slate-200 font-medium">
                                    {c.expected_answer_summary || "N/A"}
                                  </p>
                                </div>

                                {/* Generated Answer */}
                                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-1">
                                  <span className="font-semibold uppercase tracking-wider text-indigo-400 text-[10px]">
                                    Generated RAG Answer
                                  </span>
                                  <p className="text-slate-200 font-medium">
                                    {c.generated_answer}
                                  </p>
                                </div>

                                {/* LLM Judge Reasoning */}
                                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-1">
                                  <span className="font-semibold uppercase tracking-wider text-emerald-400 text-[10px]">
                                    LLM Judge Reasoning
                                  </span>
                                  <p className="text-slate-300 italic">
                                    {c.judge_reasoning ||
                                      "No reasoning provided."}
                                  </p>
                                </div>

                                {/* Citation & Latency Details */}
                                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-1">
                                  <span className="font-semibold uppercase tracking-wider text-amber-400 text-[10px]">
                                    Citation Status &amp; Latency
                                  </span>
                                  <p className="text-slate-300">
                                    {c.citation_reasoning} | Latency:{" "}
                                    <span className="font-mono text-cyan-300">
                                      {c.latency_ms}ms
                                    </span>
                                  </p>
                                </div>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    );
                  })}

                  {filteredCases.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="py-12 text-center text-slate-500 text-sm"
                      >
                        No evaluation cases match the selected filters.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
