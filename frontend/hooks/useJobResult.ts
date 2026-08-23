"use client";

import { useState, useCallback } from "react";
import { apiFetch } from "@/lib/api";

export interface JobResult {
  jobId: string;
  status: "queued" | "running" | "completed" | "failed";
  result?: Record<string, unknown> | unknown[] | string | number | boolean | null;
  error?: string;
  createdAt: number;
  completedAt?: number;
}

interface UseJobResultReturn {
  fetchJobResult: (jobId: string) => Promise<JobResult | null>;
  loading: boolean;
  error: string | null;
}

export function useJobResult(): UseJobResultReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchJobResult = useCallback(async (jobId: string): Promise<JobResult | null> => {
    if (!jobId) return null;
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch("/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: Date.now(),
          method: "tools/call",
          params: {
            name: "get_job_result",
            arguments: { jobId },
          },
        }),
      });
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error.message || JSON.stringify(data.error));
      }
      // Parse the result content
      const content = data.result?.content;
      let result: JobResult | null = null;
      if (content && Array.isArray(content)) {
        for (const c of content) {
          if (c.type === "text") {
            try {
              result = JSON.parse(c.text);
              break;
            } catch {
              // Not JSON, try next
            }
          }
        }
      }
      if (!result) {
        // Fallback: create minimal result from response
        result = {
          jobId,
          status: "completed",
          result: data.result,
          createdAt: Date.now(),
        };
      }
      return result;
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { fetchJobResult, loading, error };
}
