"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ProgressBarProps {
  /** 0-100. Omit (or pass undefined) for an indeterminate bar. */
  value?: number;
  label?: string;
  className?: string;
}

export function ProgressBar({ value, label, className }: ProgressBarProps) {
  const determinate = typeof value === "number";

  return (
    <div className={cn("w-full", className)}>
      {label && (
        <div className="mb-2 flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span>{label}</span>
          {determinate && <span className="font-mono tabular-nums">{Math.round(value)}%</span>}
        </div>
      )}
      <div className="glass-inset h-2 w-full overflow-hidden rounded-full">
        {determinate ? (
          <motion.div
            className="h-full rounded-full bg-[linear-gradient(90deg,var(--accent-indigo),var(--accent-teal))]"
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          />
        ) : (
          <motion.div
            className="h-full w-1/3 rounded-full bg-[linear-gradient(90deg,var(--accent-indigo),var(--accent-teal))]"
            animate={{ x: ["-100%", "300%"] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </div>
    </div>
  );
}
