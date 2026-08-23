"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  SpellCheck,
  BookOpenText,
  LayoutList,
  Sparkles,
  FileWarning,
  RefreshCw,
  FileText,
  ArrowLeft,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { EmptyState } from "@/components/shared/empty-state";
import { PageLoadingState } from "@/components/shared/glass-skeleton";
import { QualityScoreRing } from "@/components/suggestions/quality-score-ring";
import { SuggestionSection } from "@/components/suggestions/suggestion-section";
import { useAppStore } from "@/store/useAppStore";
import { requestImprovements } from "@/services/api";

export default function SuggestionsPage() {
  const hasHydrated = useAppStore((s) => s.hasHydrated);
  const document = useAppStore((s) => s.currentDocument);
  const suggestionsResult = useAppStore((s) => s.suggestionsResult);
  const setSuggestionsResult = useAppStore((s) => s.setSuggestionsResult);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestedFor = useRef<string | null>(null);

  const documentId = document?.id ?? null;
  const hasCurrentSuggestions = suggestionsResult?.documentId === documentId;

  useEffect(() => {
    if (!document || hasCurrentSuggestions) return;
    if (requestedFor.current === document.id) return;
    requestedFor.current = document.id;

    setLoading(true);
    setError(null);
    requestImprovements(document)
      .then(setSuggestionsResult)
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
        requestedFor.current = null;
      })
      .finally(() => setLoading(false));
  }, [document, hasCurrentSuggestions, setSuggestionsResult]);

  const handleRegenerate = async () => {
    if (!document) return;
    setLoading(true);
    setError(null);
    try {
      const result = await requestImprovements(document);
      setSuggestionsResult(result);
      toast.success("Suggestions regenerated");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(message);
      toast.error("Couldn't regenerate suggestions", { description: message });
    } finally {
      setLoading(false);
    }
  };

  if (!hasHydrated) {
    return <PageLoadingState label="Loading…" />;
  }

  if (!document) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24">
        <EmptyState
          icon={FileText}
          title="No document yet"
          description="Upload a document first — writing suggestions are generated from its extracted text."
          actionHref="/upload"
          actionLabel="Upload a document"
        />
      </div>
    );
  }

  if (loading && !hasCurrentSuggestions) {
    return <PageLoadingState label="Analyzing writing quality…" />;
  }

  if (error && !hasCurrentSuggestions) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24">
        <div className="glass rounded-[var(--radius-glass)] p-8 text-center">
          <p className="mb-4 text-sm text-[var(--accent-danger)]">{error}</p>
          <GlassButton onClick={handleRegenerate}>
            <RefreshCw className="h-4 w-4" />
            Try again
          </GlassButton>
        </div>
      </div>
    );
  }

  if (!suggestionsResult || !hasCurrentSuggestions) {
    return <PageLoadingState label="Analyzing writing quality…" />;
  }

  const { suggestions } = suggestionsResult;

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:py-20">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="mb-8">
          <Link
            href="/summary"
            className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to summary
          </Link>
          <h1 className="font-display text-2xl font-semibold sm:text-3xl">Writing suggestions</h1>
          <p className="mt-1 text-sm text-muted-foreground">{document.fileName}</p>
        </div>

        <GlassCard padding="lg" className="mb-6">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            <QualityScoreRing score={suggestions.qualityScore} />
            <div className="flex-1 space-y-4 text-center sm:text-left">
              <div>
                <h2 className="mb-1.5 font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  Overall assessment
                </h2>
                <p className="text-sm leading-relaxed sm:text-base">{suggestions.overallAssessment}</p>
              </div>
              <div className="flex items-center justify-center gap-3 sm:justify-start">
                <div className="glass-inset rounded-full px-4 py-1.5 text-xs font-medium">
                  Readability{" "}
                  <span className="font-mono font-semibold">{Math.round(suggestions.readabilityScore)}/100</span>
                </div>
                <GlassButton variant="glass" size="sm" onClick={handleRegenerate} disabled={loading}>
                  <RefreshCw className={loading ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} />
                  {loading ? "Regenerating…" : "Regenerate"}
                </GlassButton>
              </div>
            </div>
          </div>
        </GlassCard>

        <div className="grid gap-6 sm:grid-cols-2">
          <SuggestionSection icon={SpellCheck} title="Grammar" items={suggestions.grammar} />
          <SuggestionSection icon={BookOpenText} title="Readability" items={suggestions.readability} />
          <SuggestionSection icon={LayoutList} title="Formatting" items={suggestions.formatting} />
          <SuggestionSection icon={Sparkles} title="Professional tone" items={suggestions.professionalTone} />
        </div>

        <div className="mt-6">
          <SuggestionSection
            icon={FileWarning}
            title="Missing information"
            items={suggestions.missingInformation}
          />
        </div>
      </motion.div>
    </div>
  );
}
