"use client";

import { useEffect, useState } from "react";
import { X, Copy, Check, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useJobResult, JobResult } from "@/hooks/useJobResult";

interface JobResultModalProps {
  jobId: string;
  open: boolean;
  onClose: () => void;
}

export function JobResultModal({ jobId, open, onClose }: JobResultModalProps) {
  const { fetchJobResult, loading, error } = useJobResult();
  const [result, setResult] = useState<JobResult | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open && jobId) {
      fetchJobResult(jobId).then((r) => {
        if (r) setResult(r);
      });
    } else {
      setResult(null);
    }
  }, [open, jobId, fetchJobResult]);

  const copyResult = () => {
    if (!result) return;
    const text = result.result ? JSON.stringify(result.result, null, 2) : "No result";
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">Completed</Badge>;
      case "failed":
        return <Badge className="bg-red-100 text-red-700 border-red-200">Failed</Badge>;
      case "running":
        return <Badge className="bg-blue-100 text-blue-700 border-blue-200 flex items-center gap-1">
          <Loader2 className="w-3 h-3 animate-spin" /> Running
        </Badge>;
      case "queued":
        return <Badge className="bg-amber-100 text-amber-700 border-amber-200">Queued</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-background w-full max-w-3xl max-h-[85vh] rounded-lg border shadow-xl flex flex-col">
        <CardHeader className="flex items-center justify-between p-4 border-b">
          <CardTitle className="flex items-center gap-2">
            <span className="font-mono text-sm bg-muted px-2 py-0.5 rounded">{jobId}</span>
            {getStatusBadge(result?.status || "queued")}
          </CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0">
          <ScrollArea className="h-full p-4">
            {loading && (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            )}
            {error && (
              <div className="flex items-center gap-2 text-red-600 p-4 bg-red-50 rounded-lg">
                <XCircle className="w-5 h-5 shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}
            {result && !loading && !error && (
              <div className="space-y-4">
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd>{getStatusBadge(result.status)}</dd>
                  <dt className="text-muted-foreground">Created</dt>
                  <dd>{new Date(result.createdAt).toLocaleString()}</dd>
                  {result.completedAt && (
                    <>
                      <dt className="text-muted-foreground">Completed</dt>
                      <dd>{new Date(result.completedAt).toLocaleString()}</dd>
                    </>
                  )}
                  {result.error && (
                    <>
                      <dt className="text-muted-foreground">Error</dt>
                      <dd className="text-red-600 font-mono text-xs break-all">{result.error}</dd>
                    </>
                  )}
                </dl>
                {result.result && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-muted-foreground">Result</span>
                      <Button variant="ghost" size="sm" onClick={copyResult}>
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        <span className="ml-1">{copied ? "Copied!" : "Copy JSON"}</span>
                      </Button>
                    </div>
                    <pre className="bg-muted p-3 rounded text-xs overflow-x-auto font-mono max-h-96 overflow-y-auto">
                      {JSON.stringify(result.result, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </div>
    </div>
  );
}
