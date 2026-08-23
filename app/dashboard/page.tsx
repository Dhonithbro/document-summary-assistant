"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { Search, FileStack, Type, Gauge, Sparkles } from "lucide-react";
import { GlassButton } from "@/components/ui/glass-button";
import { GlassSkeletonCard } from "@/components/shared/glass-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { HistoryCard } from "@/components/dashboard/history-card";
import { useAppStore } from "@/store/useAppStore";
import { fetchHistory, deleteHistoryEntry } from "@/services/api";
import { formatNumber } from "@/lib/utils";
import type { HistoryEntry } from "@/types";

export default function DashboardPage() {
  const router = useRouter();
  const history = useAppStore((s) => s.history);
  const setHistory = useAppStore((s) => s.setHistory);
  const removeFromHistory = useAppStore((s) => s.removeFromHistory);
  const setCurrentDocument = useAppStore((s) => s.setCurrentDocument);
  const setSummaryResult = useAppStore((s) => s.setSummaryResult);
  const setSuggestionsResult = useAppStore((s) => s.setSuggestionsResult);

  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetchHistory()
      .then(setHistory)
      .catch(() => toast.error("Couldn't load your history"))
      .finally(() => setLoading(false));
    // Only fetch once on mount - setHistory is a stable zustand setter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return history;
    const q = query.toLowerCase();
    return history.filter((entry) => entry.fileName.toLowerCase().includes(q));
  }, [history, query]);

  const stats = useMemo(() => {
    const totalWords = history.reduce((sum, entry) => sum + (entry.wordCount || 0), 0);
    const scored = history.filter((entry) => typeof entry.qualityScore === "number");
    const avgQuality = scored.length
      ? Math.round(scored.reduce((sum, entry) => sum + (entry.qualityScore ?? 0), 0) / scored.length)
      : null;
    return { totalDocuments: history.length, totalWords, avgQuality };
  }, [history]);

  const handleView = (entry: HistoryEntry) => {
    setCurrentDocument(entry.document);
    setSummaryResult(entry.summaryResult ?? null);
    setSuggestionsResult(entry.suggestionsResult ?? null);
    router.push("/summary");
  };

  const handleDelete = async (id: string) => {
    const previous = history;
    removeFromHistory(id);
    try {
      await deleteHistoryEntry(id);
    } catch {
      setHistory(previous);
      toast.error("Couldn't delete that entry");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold sm:text-3xl">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">Your recent documents and summaries.</p>
        </div>
        <GlassButton onClick={() => router.push("/upload")}>
          <Sparkles className="h-4 w-4" />
          New summary
        </GlassButton>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="glass rounded-[var(--radius-glass-sm)] p-5">
          <FileStack className="mb-2 h-4 w-4 text-[var(--accent-indigo)]" />
          <div className="font-display text-2xl font-semibold tabular-nums">
            {formatNumber(stats.totalDocuments)}
          </div>
          <p className="text-xs text-muted-foreground">Documents processed</p>
        </div>
        <div className="glass rounded-[var(--radius-glass-sm)] p-5">
          <Type className="mb-2 h-4 w-4 text-[var(--accent-teal)]" />
          <div className="font-display text-2xl font-semibold tabular-nums">
            {formatNumber(stats.totalWords)}
          </div>
          <p className="text-xs text-muted-foreground">Words summarized</p>
        </div>
        <div className="glass col-span-2 rounded-[var(--radius-glass-sm)] p-5 sm:col-span-1">
          <Gauge className="mb-2 h-4 w-4 text-[var(--accent-violet)]" />
          <div className="font-display text-2xl font-semibold tabular-nums">
            {stats.avgQuality !== null ? stats.avgQuality : "—"}
          </div>
          <p className="text-xs text-muted-foreground">Average quality score</p>
        </div>
      </div>

      {history.length > 0 && (
        <div className="relative mb-6 max-w-sm">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by file name…"
            className="glass-inset h-11 w-full rounded-full pl-11 pr-4 text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <GlassSkeletonCard key={i} lines={2} />
          ))}
        </div>
      ) : history.length === 0 ? (
        <EmptyState
          icon={FileStack}
          title="No documents yet"
          description="Upload your first PDF or image to see it summarized here."
          actionHref="/upload"
          actionLabel="Upload a document"
        />
      ) : filtered.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          No documents match &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {filtered.map((entry) => (
              <HistoryCard key={entry.id} entry={entry} onView={handleView} onDelete={handleDelete} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
