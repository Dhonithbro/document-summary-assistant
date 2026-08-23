"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Copy,
  Download,
  RefreshCw,
  Clock,
  FileText,
  Image as ImageIcon,
  ArrowRight,
  ListChecks,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { EmptyState } from "@/components/shared/empty-state";
import { PageLoadingState } from "@/components/shared/glass-skeleton";
import { LengthToggle } from "@/components/summary/length-toggle";
import { BulletList } from "@/components/summary/bullet-list";
import { KeywordChips } from "@/components/summary/keyword-chips";
import { OriginalTextPanel } from "@/components/summary/original-text-panel";
import { useAppStore } from "@/store/useAppStore";
import { requestSummary } from "@/services/api";
import { downloadTextFile, formatNumber } from "@/lib/utils";

export default function SummaryPage() {
  const hasHydrated = useAppStore((s) => s.hasHydrated);
  const document = useAppStore((s) => s.currentDocument);
  const summaryResult = useAppStore((s) => s.summaryResult);
  const activeLength = useAppStore((s) => s.activeSummaryLength);
  const setActiveLength = useAppStore((s) => s.setActiveSummaryLength);
  const setSummaryResult = useAppStore((s) => s.setSummaryResult);
  const [regenerating, setRegenerating] = useState(false);

  if (!hasHydrated) {
    return <PageLoadingState label="Loading your summary…" />;
  }

  if (!document || !summaryResult) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24">
        <EmptyState
          icon={FileText}
          title="No summary yet"
          description="Upload a PDF or image to generate a summary, key points, and keywords."
          actionHref="/upload"
          actionLabel="Upload a document"
        />
      </div>
    );
  }

  const { summary } = summaryResult;
  const activeSummaryText = summary[activeLength];

  const handleCopy = async () => {
    await navigator.clipboard.writeText(activeSummaryText);
    toast.success("Summary copied to clipboard");
  };

  const handleDownload = () => {
    const content = [
      `${document.fileName} — ${activeLength} summary`,
      "=".repeat(40),
      activeSummaryText,
      "",
      "Key points:",
      ...summary.keyPoints.map((p) => `- ${p}`),
      "",
      "Keywords:",
      summary.keywords.join(", "),
    ].join("\n");
    downloadTextFile(`${document.fileName.replace(/\.[^.]+$/, "")}-summary.txt`, content);
    toast.success("Summary downloaded");
  };

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const result = await requestSummary(document);
      setSummaryResult(result);
      toast.success("Summary regenerated");
    } catch (error) {
      toast.error("Couldn't regenerate the summary", {
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:py-20">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-indigo)]">
              Step 2 of 2
            </span>
            <h1 className="font-display text-2xl font-semibold sm:text-3xl">{document.fileName}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                {document.sourceKind === "pdf" ? (
                  <FileText className="h-3.5 w-3.5" />
                ) : (
                  <ImageIcon className="h-3.5 w-3.5" />
                )}
                {formatNumber(document.wordCount)} words
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {summaryResult.readingTimeMinutes} min read
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ListChecks className="h-3.5 w-3.5" />
                {summary.confidenceScore}% confidence
              </span>
            </div>
          </div>
          <LengthToggle value={activeLength} onChange={setActiveLength} />
        </div>

        <GlassCard padding="lg" className="mb-6">
          <motion.p
            key={activeLength}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="text-[15px] leading-relaxed sm:text-base"
          >
            {activeSummaryText}
          </motion.p>

          <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[rgb(var(--border-rgb)/0.08)] pt-5">
            <GlassButton variant="glass" size="sm" onClick={handleCopy}>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </GlassButton>
            <GlassButton variant="glass" size="sm" onClick={handleDownload}>
              <Download className="h-3.5 w-3.5" />
              Download .txt
            </GlassButton>
            <GlassButton variant="glass" size="sm" onClick={handleRegenerate} disabled={regenerating}>
              <RefreshCw className={regenerating ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} />
              {regenerating ? "Regenerating…" : "Regenerate"}
            </GlassButton>
          </div>
        </GlassCard>

        <div className="mb-6 grid gap-6 sm:grid-cols-2">
          <GlassCard padding="lg">
            <h2 className="mb-4 font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Main ideas
            </h2>
            <BulletList items={summary.mainIdeas} />
          </GlassCard>
          <GlassCard padding="lg">
            <h2 className="mb-4 font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Key points
            </h2>
            <BulletList items={summary.keyPoints} />
          </GlassCard>
        </div>

        {summary.actionItems.length > 0 && (
          <GlassCard padding="lg" className="mb-6">
            <h2 className="mb-4 font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Action items
            </h2>
            <BulletList items={summary.actionItems} variant="check" />
          </GlassCard>
        )}

        <GlassCard padding="lg" className="mb-6">
          <h2 className="mb-4 font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Keywords &amp; topics
          </h2>
          <KeywordChips keywords={summary.keywords} />
          {summary.topics.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[rgb(var(--border-rgb)/0.08)] pt-4">
              {summary.topics.map((topic) => (
                <span key={topic} className="text-xs font-medium text-muted-foreground">
                  #{topic.replace(/\s+/g, "")}
                </span>
              ))}
            </div>
          )}
        </GlassCard>

        <div className="mb-6">
          <OriginalTextPanel text={document.text} />
        </div>

        <Link href="/suggestions">
          <GlassButton size="lg" className="w-full">
            Continue to writing suggestions
            <ArrowRight className="h-4 w-4" />
          </GlassButton>
        </Link>
      </motion.div>
    </div>
  );
}
