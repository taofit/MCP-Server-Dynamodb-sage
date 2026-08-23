"use client";

import { useState, useEffect } from "react";
import { JobResultModal } from "@/components/JobResultModal";

interface JobResultPortalProps {
  jobId: string | null;
  onClose: () => void;
}

export function JobResultPortal({ jobId, onClose }: JobResultPortalProps) {
  const [Modal, setModal] = useState<React.ComponentType<{ jobId: string; open: boolean; onClose: () => void }> | null>(null);

  useEffect(() => {
    import("@/components/JobResultModal").then((mod) => setModal(() => mod.JobResultModal));
  }, []);

  if (!jobId || !Modal) return null;

  return <Modal jobId={jobId} open={true} onClose={onClose} />;
}
