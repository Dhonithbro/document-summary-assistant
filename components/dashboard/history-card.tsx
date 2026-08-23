"use client";

import { motion } from "framer-motion";
import { FileText, Image as ImageIcon, Trash2, ChevronRight } from "lucide-react";
import { formatNumber, formatRelativeTime, scoreLabel } from "@/lib/utils";
import type { HistoryEntry } from "@/types";

function scoreColor(score: number): string {
  if (score >= 70) return "var(--accent-success)";
  if (score >= 50) return "var(--accent-warning)";
  return "var(--accent-danger)";
}

interface HistoryCardProps {
  entry: HistoryEntry;
  onView: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
}

export function HistoryCard({ entry, onView, onDelete }: HistoryCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="glass group flex flex-col rounded-[var(--radius-glass-sm)] p-5 transition-shadow hover:shadow-[0_16px_40px_-16px_rgb(20_20_40/0.25)]"
    >
      <div className="mb-3 flex items-start justify-between">
        <div className="glass-inset flex h-10 w-10 items-center justify-center rounded-xl">
          {entry.sourceKind === "pdf" ? (
            <FileText className="h-4.5 w-4.5 text-[var(--accent-indigo)]" strokeWidth={1.75} />
          ) : (
            <ImageIcon className="h-4.5 w-4.5 text-[var(--accent-teal)]" strokeWidth={1.75} />
          )}
        </div>
        {typeof entry.qualityScore === "number" && (
          <div
            className="rounded-full px-2.5 py-1 text-[11px] font-semibold"
            style={{
              color: scoreColor(entry.qualityScore),
              backgroundColor: `color-mix(in srgb, ${scoreColor(entry.qualityScore)} 16%, transparent)`,
            }}
          >
            {Math.round(entry.qualityScore)} · {scoreLabel(entry.qualityScore)}
          </div>
        )}
      </div>

      <button type="button" onClick={() => onView(entry)} className="flex-1 text-left">
        <p className="mb-1 line-clamp-2 font-display text-sm font-semibold leading-snug">
          {entry.fileName}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatNumber(entry.wordCount)} words · {formatRelativeTime(entry.createdAt)}
        </p>
      </button>

      <div className="mt-4 flex items-center justify-between border-t border-[rgb(var(--border-rgb)/0.08)] pt-3">
        <button
          type="button"
          onClick={() => onView(entry)}
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-indigo)] transition-opacity hover:opacity-75"
        >
          View summary
          <ChevronRight className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(entry.id)}
          aria-label={`Delete ${entry.fileName}`}
          className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground opacity-0 transition-opacity hover:text-[var(--accent-danger)] group-hover:opacity-100"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
