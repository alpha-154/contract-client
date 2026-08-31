"use client";

import React, { useEffect } from "react";
import { useDigestsStore } from "@/stores/digests.store";
import { DeadlineAlert } from "@/types/digest";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Calendar,
  Clock,
  AlertTriangle,
  RefreshCw,
  FileText,
  ShieldAlert,
  Bell,
  CheckCircle2,
  CalendarDays,
} from "lucide-react";

export default function DeadlinesDashboardPage() {
  const {
    latestDigest,
    upcomingDeadlines,
    selectedWindow,
    isLoading,
    error,
    fetchLatestDigest,
    fetchUpcomingDeadlines,
    setWindow,
  } = useDigestsStore();

  useEffect(() => {
    fetchLatestDigest();
    fetchUpcomingDeadlines(selectedWindow);
  }, [fetchLatestDigest, fetchUpcomingDeadlines, selectedWindow]);

  const handleWindowChange = (val: string) => {
    const windowDays = parseInt(val, 10);
    if (!isNaN(windowDays)) {
      setWindow(windowDays);
    }
  };

  // Sort deadlines by urgency (days_remaining ascending)
  const sortedDeadlines = [...upcomingDeadlines].sort(
    (a, b) => a.days_remaining - b.days_remaining
  );

  const urgentCount = sortedDeadlines.filter((d) => d.days_remaining < 14).length;
  const renewalCount = sortedDeadlines.filter((d) => d.deadline_type === "renewal").length;
  const expirationCount = sortedDeadlines.filter((d) => d.deadline_type === "expiration").length;

  const getUrgencyBadge = (daysRemaining: number) => {
    if (daysRemaining < 14) {
      return (
        <Badge
          variant="destructive"
          className="bg-rose-950 text-rose-300 border-rose-800 font-semibold px-2.5 py-0.5 animate-pulse flex items-center gap-1 w-fit"
        >
          <AlertTriangle className="w-3 h-3 text-rose-400" />
          Urgent ({daysRemaining}d left)
        </Badge>
      );
    } else if (daysRemaining < 30) {
      return (
        <Badge
          variant="outline"
          className="border-amber-700 bg-amber-950/60 text-amber-300 font-medium px-2.5 py-0.5 flex items-center gap-1 w-fit"
        >
          <Clock className="w-3 h-3 text-amber-400" />
          Approaching ({daysRemaining}d left)
        </Badge>
      );
    } else {
      return (
        <Badge
          variant="outline"
          className="border-slate-700 bg-slate-900 text-slate-300 font-medium px-2.5 py-0.5 flex items-center gap-1 w-fit"
        >
          <Calendar className="w-3 h-3 text-slate-400" />
          Standard ({daysRemaining}d left)
        </Badge>
      );
    }
  };

  const getDeadlineTypeBadge = (type: string) => {
    switch (type.toLowerCase()) {
      case "renewal":
        return (
          <Badge className="bg-indigo-950/80 text-indigo-300 border-indigo-800 uppercase font-mono text-[10px]">
            Renewal
          </Badge>
        );
      case "expiration":
        return (
          <Badge className="bg-rose-950/80 text-rose-300 border-rose-800 uppercase font-mono text-[10px]">
            Expiration
          </Badge>
        );
      case "effective":
        return (
          <Badge className="bg-emerald-950/80 text-emerald-300 border-emerald-800 uppercase font-mono text-[10px]">
            Effective Date
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-slate-400 uppercase font-mono text-[10px]">
            {type}
          </Badge>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-400 bg-indigo-950/80 border border-indigo-800/60 rounded-full flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5" /> Proactive Monitoring Engine
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Celery Beat Daily Scan
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight mt-2 text-white flex items-center gap-3">
              Upcoming Contract Deadlines &amp; Renewals
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Automated detection of expiration dates, renewal notice windows, and effective contract terms.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={() => {
                fetchLatestDigest();
                fetchUpcomingDeadlines(selectedWindow);
              }}
              disabled={isLoading}
              variant="outline"
              className="bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800 hover:text-white"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
              Refresh Scan Data
            </Button>
          </div>
        </div>

        {/* Global Error Alerts */}
        {error && (
          <Alert variant="destructive" className="bg-red-950/80 border-red-800 text-red-200">
            <AlertTriangle className="w-5 h-5" />
            <AlertTitle className="font-semibold">Error Loading Deadlines</AlertTitle>
            <AlertDescription className="text-sm text-red-300 mt-1">{error}</AlertDescription>
          </Alert>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                Total In-Window Deadlines
                <CalendarDays className="w-4 h-4 text-indigo-400" />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-3xl font-black text-white">{sortedDeadlines.length}</div>
              <p className="text-xs text-slate-400 mt-1">Within {selectedWindow}-day window</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                Urgent (&lt;14 Days)
                <AlertTriangle className="w-4 h-4 text-rose-400" />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-3xl font-black text-rose-400">{urgentCount}</div>
              <p className="text-xs text-rose-400/80 mt-1 font-medium">Requires immediate action</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                Renewals Due
                <RefreshCw className="w-4 h-4 text-amber-400" />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-3xl font-black text-amber-300">{renewalCount}</div>
              <p className="text-xs text-slate-400 mt-1">Notice window deadlines</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/90 border-slate-800 text-slate-100 shadow-md">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center justify-between">
                Contract Expirations
                <Clock className="w-4 h-4 text-cyan-400" />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-3xl font-black text-cyan-300">{expirationCount}</div>
              <p className="text-xs text-slate-400 mt-1">Expiring agreement terms</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Area */}
        <div className="space-y-6">
          <Tabs defaultValue="30" value={String(selectedWindow)} onValueChange={handleWindowChange}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800 pb-3">
              <TabsList className="bg-slate-900/80 border border-slate-800 p-1">
                <TabsTrigger value="30" className="gap-2">
                  <Clock className="w-3.5 h-3.5 text-rose-400" />
                  30 Days Window
                </TabsTrigger>
                <TabsTrigger value="60" className="gap-2">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  60 Days Window
                </TabsTrigger>
                <TabsTrigger value="90" className="gap-2">
                  <CalendarDays className="w-3.5 h-3.5 text-indigo-400" />
                  90 Days Window
                </TabsTrigger>
              </TabsList>

              {latestDigest?.generated_at && (
                <span className="text-xs text-slate-500 font-mono flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Last Celery Digest: {new Date(latestDigest.generated_at).toLocaleString()}
                </span>
              )}
            </div>

            <TabsContent value={String(selectedWindow)} className="mt-6 space-y-4">
              {isLoading && sortedDeadlines.length === 0 && (
                <div className="py-20 text-center text-slate-400 space-y-3">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto text-indigo-500" />
                  <p className="text-sm font-medium">Scanning upcoming contract deadlines...</p>
                </div>
              )}

              {!isLoading && sortedDeadlines.length === 0 && (
                <Card className="bg-slate-900/40 border-slate-800 py-16 text-center">
                  <CardContent className="space-y-3">
                    <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500/80" />
                    <h3 className="text-base font-semibold text-slate-300">No Upcoming Deadlines</h3>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      There are no contract expirations or renewal deadlines falling within the next {selectedWindow} days.
                    </p>
                  </CardContent>
                </Card>
              )}

              {sortedDeadlines.length > 0 && (
                <Card className="bg-slate-900/70 border-slate-800 backdrop-blur-xl shadow-2xl overflow-hidden">
                  <Table>
                    <TableHeader className="bg-slate-950/60">
                      <TableRow className="border-slate-800">
                        <TableHead className="text-slate-300 font-semibold">Document Filename</TableHead>
                        <TableHead className="text-slate-300 font-semibold">Document Category</TableHead>
                        <TableHead className="text-slate-300 font-semibold">Deadline Event</TableHead>
                        <TableHead className="text-slate-300 font-semibold">Target Date</TableHead>
                        <TableHead className="text-slate-300 font-semibold">Urgency &amp; Days Remaining</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sortedDeadlines.map((item, idx) => (
                        <TableRow
                          key={`${item.document_id}-${item.deadline_type}-${idx}`}
                          className="border-slate-800/60 hover:bg-slate-800/50"
                        >
                          <TableCell className="font-semibold text-slate-100 flex items-center gap-2">
                            <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                            <span className="truncate max-w-xs">{item.filename}</span>
                          </TableCell>

                          <TableCell className="capitalize text-slate-300 text-xs font-medium">
                            {item.document_type.replace(/_/g, " ")}
                          </TableCell>

                          <TableCell>{getDeadlineTypeBadge(item.deadline_type)}</TableCell>

                          <TableCell className="text-xs font-mono text-slate-200">
                            {item.deadline_date}
                          </TableCell>

                          <TableCell>{getUrgencyBadge(item.days_remaining)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
