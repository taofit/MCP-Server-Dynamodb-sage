"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useNotificationsStore, Notification } from "@/store/notifications";
import { sseUrl } from "@/lib/api";
import { JobResultPortal } from "@/components/JobResultPortal";

export function SSEProvider({ children }: { children: React.ReactNode }) {
  const fetchNotifications = useNotificationsStore((s) => s.fetchNotifications);
  const [toastJobId, setToastJobId] = useState<string | null>(null);

  useEffect(() => {
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    function connect() {
      const sseBase =
        process.env.NEXT_PUBLIC_SSE_URL ||
        (typeof window !== "undefined" &&
        (window.location.hostname === "localhost" ||
          window.location.hostname === "127.0.0.1")
          ? "http://localhost:8081"
          : `http://${window.location.hostname}:8081`);
      const evtSource = new EventSource(sseUrl(sseBase + "/api/events"));

      evtSource.onmessage = (event) => {
        try {
          const data: Notification = JSON.parse(event.data);
          const desc = [data.table, data.message].filter(Boolean).join(" — ");
          const jobId = data.jobId || undefined;
          
          const toastOptions: any = {
            description: desc + (jobId ? ` \u2014 Job: ${jobId}` : ""),
            action: jobId ? {
              label: "View Result",
              onClick: () => setToastJobId(jobId),
            } : undefined,
          };
          
          if (data.severity === "error") {
            toast.error(data.operation, toastOptions);
          } else if (data.severity === "warning") {
            toast.warning(data.operation, toastOptions);
          } else if (data.severity === "success") {
            toast.success(data.operation, toastOptions);
          } else {
            toast.info(data.operation, toastOptions);
          }
          fetchNotifications();
        } catch {
          // ignore malformed events
        }
      };

      evtSource.onerror = () => {
        evtSource.close();
        reconnectTimer = setTimeout(connect, 3000);
      };

      return evtSource;
    }

    const source = connect();

    return () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      source.close();
    };
  }, [fetchNotifications]);

  return (
    <>
      {children}
      <JobResultPortal jobId={toastJobId} onClose={() => setToastJobId(null)} />
    </>
  );
}
