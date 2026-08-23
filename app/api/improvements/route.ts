import { NextRequest, NextResponse } from "next/server";
import { generateSuggestions, generateQualityScore, GeminiServiceError } from "@/lib/gemini";
import { historyStore } from "@/lib/storage";
import { improvementsRequestSchema, type ApiError, type SuggestionsResult, type HistoryEntry } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json<ApiError>({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = improvementsRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json<ApiError>(
      { error: "Invalid request.", detail: parsed.error.issues[0]?.message },
      { status: 400 }
    );
  }

  const { document } = parsed.data;

  try {
    const [suggestions, quality] = await Promise.all([
      generateSuggestions(document.text),
      generateQualityScore(document.text),
    ]);
    suggestions.qualityScore = quality.qualityScore;
    if (!suggestions.overallAssessment) {
      suggestions.overallAssessment = quality.rationale;
    }

    const result: SuggestionsResult = {
      documentId: document.id,
      suggestions,
      generatedAt: new Date().toISOString(),
    };

    const existing = await historyStore.get(document.id);
    const entry: HistoryEntry = {
      id: document.id,
      fileName: document.fileName,
      sourceKind: document.sourceKind,
      wordCount: document.wordCount,
      qualityScore: quality.qualityScore,
      createdAt: existing?.createdAt ?? document.createdAt,
      document,
      summaryResult: existing?.summaryResult,
      suggestionsResult: result,
    };
    await historyStore.save(entry);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof GeminiServiceError) {
      return NextResponse.json<ApiError>({ error: error.message }, { status: 502 });
    }
    console.error("[/api/improvements]", error);
    return NextResponse.json<ApiError>(
      { error: "Something went wrong while analyzing this document. Please try again." },
      { status: 500 }
    );
  }
}
