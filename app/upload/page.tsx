"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Sparkles, RotateCcw } from "lucide-react";
import { UploadArea } from "@/components/upload/upload-area";
import { ProcessingStages, type ProcessingStage, type StageStatus } from "@/components/upload/processing-stages";
import { GlassButton } from "@/components/ui/glass-button";
import { SectionHeading } from "@/components/shared/section-heading";
import { useOcr } from "@/hooks/useOcr";
import { extractPdfText, requestSummary } from "@/services/api";
import { useAppStore } from "@/store/useAppStore";
import { countWords, generateId } from "@/lib/utils";
import type { ExtractedDocument, SourceKind } from "@/types";

type FlowStatus = "idle" | "processing" | "error";
const STAGE_ORDER = ["extract", "summarize"] as const;

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<FlowStatus>("idle");
  const [stageIndex, setStageIndex] = useState(-1);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const ocr = useOcr();
  const setCurrentDocument = useAppStore((s) => s.setCurrentDocument);
  const setSummaryResult = useAppStore((s) => s.setSummaryResult);

  const handleClear = useCallback(() => {
    setFile(null);
    setStatus("idle");
    setStageIndex(-1);
    setErrorMessage(null);
    ocr.reset();
  }, [ocr]);

  const runFlow = useCallback(async () => {
    if (!file) return;
    setStatus("processing");
    setErrorMessage(null);

    try {
      const sourceKind: SourceKind = file.type === "application/pdf" ? "pdf" : "image";
      setStageIndex(0);

      let text: string;
      let pageCount: number | undefined;

      if (sourceKind === "pdf") {
        const result = await extractPdfText(file);
        text = result.text;
        pageCount = result.pageCount;
      } else {
        text = await ocr.recognize(file);
      }

      const document: ExtractedDocument = {
        id: generateId(),
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        sourceKind,
        text,
        pageCount,
        wordCount: countWords(text),
        createdAt: new Date().toISOString(),
      };
      setCurrentDocument(document);

      setStageIndex(1);
      const summaryResult = await requestSummary(document);
      setSummaryResult(summaryResult);
      setStageIndex(2);

      router.push("/summary");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong. Please try again.";
      setErrorMessage(message);
      setStatus("error");
      toast.error("Couldn't process this document", { description: message });
    }
  }, [file, ocr, setCurrentDocument, setSummaryResult, router]);

  const stageStatus = (index: number): StageStatus => {
    if (status === "error" && stageIndex === index) return "error";
    if (index < stageIndex) return "done";
    if (index === stageIndex) return "active";
    return "pending";
  };

  const stages: ProcessingStage[] = [
    {
      id: STAGE_ORDER[0],
      label: file?.type === "application/pdf" ? "Extracting text from PDF" : "Reading text from image (OCR)",
      detail:
        stageStatus(0) === "active" && file?.type !== "application/pdf"
          ? ocr.status === "loading-model"
            ? "Loading the OCR model…"
            : "Recognizing text…"
          : stageStatus(0) === "active"
          ? "Reading the document…"
          : undefined,
      status: stageStatus(0),
      progress: file && file.type !== "application/pdf" ? Math.round(ocr.progress * 100) : undefined,
    },
    {
      id: STAGE_ORDER[1],
      label: "Generating AI summary",
      detail: stageStatus(1) === "active" ? "Gemini is reading the document…" : undefined,
      status: stageStatus(1),
    },
  ];

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:py-24">
      <SectionHeading
        eyebrow="Step 1 of 2"
        title="Upload a document"
        description="PDF pages are read directly. Images are read with on-device OCR, right in your browser."
        className="mb-10"
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-6"
      >
        {status === "idle" && (
          <UploadArea onFileSelected={setFile} selectedFile={file} onClear={handleClear} />
        )}

        {(status === "processing" || status === "error") && <ProcessingStages stages={stages} />}

        {status === "error" && errorMessage && (
          <div className="glass-inset rounded-2xl border border-[rgb(255_69_58/0.25)] px-5 py-4 text-sm text-[var(--accent-danger)]">
            {errorMessage}
          </div>
        )}

        <div className="flex items-center gap-3">
          {status === "idle" && file && (
            <GlassButton size="lg" className="flex-1" onClick={runFlow}>
              <Sparkles className="h-4 w-4" />
              Generate summary
            </GlassButton>
          )}
          {status === "error" && (
            <>
              <GlassButton size="lg" className="flex-1" onClick={runFlow}>
                <RotateCcw className="h-4 w-4" />
                Try again
              </GlassButton>
              <GlassButton size="lg" variant="outline" onClick={handleClear}>
                Choose a different file
              </GlassButton>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
