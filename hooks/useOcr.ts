"use client";

import { useCallback, useRef, useState } from "react";
import type { Worker } from "tesseract.js";

export type OcrStatus = "idle" | "loading-model" | "recognizing" | "done" | "error";

interface OcrState {
  status: OcrStatus;
  progress: number; // 0-1
  error: string | null;
}

/**
 * Runs OCR entirely in the browser via a Tesseract.js worker, so we get real,
 * live progress updates instead of faking a progress bar around a single
 * server round-trip. PDFs skip this hook entirely - text extraction for
 * those happens server-side via pdf-parse (see /api/extract).
 */
export function useOcr() {
  const [state, setState] = useState<OcrState>({ status: "idle", progress: 0, error: null });
  const workerRef = useRef<Worker | null>(null);

  const recognize = useCallback(async (file: File): Promise<string> => {
    setState({ status: "loading-model", progress: 0, error: null });

    try {
      const { createWorker } = await import("tesseract.js");

      const worker = await createWorker("eng", 1, {
        logger: (message) => {
          if (message.status === "recognizing text") {
            setState((prev) => ({ ...prev, status: "recognizing", progress: message.progress }));
          }
        },
      });
      workerRef.current = worker;

      setState((prev) => ({ ...prev, status: "recognizing" }));
      const { data } = await worker.recognize(file);

      await worker.terminate();
      workerRef.current = null;

      const text = data.text.trim();
      if (!text) {
        throw new Error(
          "No text was detected in this image. Try a higher-resolution scan with clear, upright text."
        );
      }

      setState({ status: "done", progress: 1, error: null });
      return text;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "OCR failed. Please try a different image.";
      setState({ status: "error", progress: 0, error: message });
      throw new Error(message);
    }
  }, []);

  const reset = useCallback(() => {
    setState({ status: "idle", progress: 0, error: null });
  }, []);

  return { ...state, recognize, reset };
}
