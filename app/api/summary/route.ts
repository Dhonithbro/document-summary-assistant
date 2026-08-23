import { NextRequest, NextResponse } from "next/server";
import { generateSummary, GeminiServiceError } from "@/lib/gemini";
import { historyStore } from "@/lib/storage";
import { countWords, estimateReadingTimeMinutes } from "@/lib/utils";
import { summaryRequestSchema, type ApiError, type SummaryResult, type HistoryEntry } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json<ApiError>({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = summaryRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json<ApiError>(
      { error: "Invalid request.", detail: parsed.error.issues[0]?.message },
      { status: 400 }
    );
  }

  const { document } = parsed.data;

  try {
    const summary = await generateSummary(document.text, document.fileName);
    const wordCount = document.wordCount || countWords(document.text);

    const result: SummaryResult = {
      documentId: document.id,
      summary,
      wordCount,
      readingTimeMinutes: estimateReadingTimeMinutes(wordCount),
      generatedAt: new Date().toISOString(),
    };

    // Persist/refresh this document's history entry so it shows up on the
    // dashboard immediately, and so /api/improvements can attach suggestions
    // to the same entry later.
    const existing = await historyStore.get(document.id);
    const entry: HistoryEntry = {
      id: document.id,
      fileName: document.fileName,
      sourceKind: document.sourceKind,
      wordCount,
      qualityScore: existing?.qualityScore,
      createdAt: existing?.createdAt ?? document.createdAt,
      document,
      summaryResult: result,
      suggestionsResult: existing?.suggestionsResult,
    };
    await historyStore.save(entry);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof GeminiServiceError) {
      return NextResponse.json<ApiError>({ error: error.message }, { status: 502 });
    }
    console.error("[/api/summary]", error);
    return NextResponse.json<ApiError>(
      { error: "Something went wrong while generating the summary. Please try again." },
      { status: 500 }
    );
  }
}
