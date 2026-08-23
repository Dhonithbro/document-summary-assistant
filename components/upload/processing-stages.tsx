"use client";

import { motion } from "framer-motion";
import { Check, Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProgressBar } from "@/components/shared/progress-bar";

export type StageStatus = "pending" | "active" | "done" | "error";

export interface ProcessingStage {
  id: string;
  label: string;
  detail?: string;
  status: StageStatus;
  /** 0-100, shown only when status is "active" and a value is known. */
  progress?: number;
}

export function ProcessingStages({ stages }: { stages: ProcessingStage[] }) {
  return (
    <div className="glass rounded-[var(--radius-glass)] p-6 sm:p-8">
      <ol className="space-y-5">
        {stages.map((stage, index) => (
          <li key={stage.id} className="flex gap-4">
            <div className="flex flex-col items-center">
              <StageIcon status={stage.status} index={index} />
              {index < stages.length - 1 && (
                <span
                  className={cn(
                    "mt-1 h-full min-h-[1.5rem] w-px flex-1",
                    stage.status === "done" ? "bg-[var(--accent-indigo)]" : "bg-[rgb(var(--border-rgb)/0.12)]"
                  )}
                />
              )}
            </div>
            <div className="flex-1 pb-1">
              <p
                className={cn(
                  "text-sm font-medium transition-colors",
                  stage.status === "pending" ? "text-muted-foreground" : "text-foreground"
                )}
              >
                {stage.label}
              </p>
              {stage.detail && stage.status !== "pending" && (
                <p className="mt-0.5 text-xs text-muted-foreground">{stage.detail}</p>
              )}
              {stage.status === "active" && (
                <div className="mt-3 max-w-xs">
                  <ProgressBar value={stage.progress} />
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function StageIcon({ status, index }: { status: StageStatus; index: number }) {
  if (status === "done") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(115deg,var(--accent-indigo),var(--accent-violet))] text-white">
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    );
  }
  if (status === "active") {
    return (
      <motion.span
        className="glass-inset flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--accent-indigo)]"
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
      >
        <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={2.5} />
      </motion.span>
    );
  }
  if (status === "error") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-danger)] text-white">
        <AlertCircle className="h-3.5 w-3.5" strokeWidth={2.5} />
      </span>
    );
  }
  return (
    <span className="glass-inset flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-muted-foreground">
      {index + 1}
    </span>
  );
}
