import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import {
  type Summary,
  type Suggestions,
  type SuggestionItem,
  summarySchema,
  suggestionsSchema,
} from "@/types";

/**
 * Modular AI service layer.
 *
 * This is the ONLY module in the app that talks to Gemini. UI components and
 * API routes never call the SDK directly - they call the named helpers below.
 * Swapping providers (e.g. to a different model family) means editing this
 * file only.
 *
 * Model note: Gemini's Flash line ships new versions roughly every few
 * weeks, so the model id is a configurable constant rather than something
 * scattered through the codebase. Bump GEMINI_MODEL (or the env var) if
 * Google ships a newer stable Flash model - see
 * https://ai.google.dev/gemini-api/docs/models for the current lineup.
 */

const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-3.7-flash";

// Defensive cap so a pathological upload can't balloon latency/cost. Gemini
// 3.7 Flash's context window comfortably fits far more than this - it's a
// sanity ceiling, not a real-world limit for typical documents.
const MAX_INPUT_CHARS = 120_000;

export class GeminiServiceError extends Error {
  constructor(message: string, public cause?: unknown) {
    super(message);
    this.name = "GeminiServiceError";
  }
}

let client: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiServiceError(
      "GEMINI_API_KEY is not set. Add it to .env.local (see README for how to get a key)."
    );
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey });
  }
  return client;
}

function clampText(text: string): string {
  if (text.length <= MAX_INPUT_CHARS) return text;
  return `${text.slice(0, MAX_INPUT_CHARS)}\n\n[... document truncated for length ...]`;
}

/** Strip ```json fences models sometimes add even when JSON mode is on. */
function extractJson(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  return fenced ? fenced[1].trim() : trimmed;
}

async function generateJson<T>(params: {
  prompt: string;
  schema: z.ZodType<T>;
  temperature?: number;
}): Promise<T> {
  const ai = getClient();

  let responseText: string;
  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: params.prompt,
      config: {
        responseMimeType: "application/json",
        temperature: params.temperature ?? 0.4,
      },
    });
    responseText = response.text ?? "";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    const isOverloaded = error?.status === 503 || error?.message?.includes("high demand") || error?.message?.includes("503");
    throw new GeminiServiceError(
      isOverloaded 
        ? "The AI service is currently experiencing high demand. Please try again in a few moments."
        : "The AI service didn't respond. Check your GEMINI_API_KEY and network connection, then try again.",
      error
    );
  }

  if (!responseText) {
    throw new GeminiServiceError("The AI service returned an empty response. Please try again.");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(extractJson(responseText));
  } catch (error) {
    throw new GeminiServiceError(
      "The AI service returned a response we couldn't understand. Please try again.",
      error
    );
  }

  const result = params.schema.safeParse(parsedJson);
  if (!result.success) {
    throw new GeminiServiceError(
      "The AI response didn't match the expected format. Please try again.",
      result.error
    );
  }

  return result.data;
}

// ---------------------------------------------------------------------------
// generateSummary — short/medium/long summaries + the rest of the Summary page
// ---------------------------------------------------------------------------

export async function generateSummary(text: string, fileName?: string): Promise<Summary> {
  const prompt = `You are an expert editor producing a structured summary of a document for a professional reader. ${
    fileName ? `The source file is named "${fileName}". ` : ""
  }Read the document text below and respond with ONLY a JSON object (no markdown, no commentary) matching exactly this shape:

{
  "short": string,        // 1-2 sentences (~40-60 words), the single most essential takeaway
  "medium": string,       // one paragraph (~120-180 words) covering the main narrative
  "long": string,         // 3-5 paragraphs (~300-450 words), a comprehensive summary
  "mainIdeas": string[],  // 3-6 short bullet strings: the core theses/arguments
  "keyPoints": string[],  // 5-10 short bullet strings: more granular supporting points
  "actionItems": string[],// concrete action items, decisions, or next steps implied by the text. Return an empty array if the document contains none - do not invent tasks that aren't there.
  "keywords": string[],   // 8-15 important single words or short phrases from the text
  "topics": string[],     // 3-6 broad topic/category tags for this document
  "confidenceScore": number // 0-100, your own confidence that this summary accurately reflects the source text
}

Base everything strictly on the document text - do not add outside knowledge or speculation. If the text looks like it came from OCR and contains obvious garbled fragments, summarize around them rather than inventing meaning for them.

DOCUMENT TEXT:
"""
${clampText(text)}
"""`;

  return generateJson({ prompt, schema: summarySchema });
}

// ---------------------------------------------------------------------------
// generateKeyPoints — standalone focused call (e.g. for isolated regeneration)
// ---------------------------------------------------------------------------

const keyPointsSchema = z.object({ keyPoints: z.array(z.string()) });

export async function generateKeyPoints(text: string): Promise<string[]> {
  const prompt = `Extract the 5-10 most important key points from the document text below, as a JSON object of the exact shape {"keyPoints": string[]}. Each point should be one clear, self-contained sentence. Respond with ONLY the JSON object.

DOCUMENT TEXT:
"""
${clampText(text)}
"""`;

  const result = await generateJson({ prompt, schema: keyPointsSchema });
  return result.keyPoints;
}

// ---------------------------------------------------------------------------
// generateKeywords — standalone focused call
// ---------------------------------------------------------------------------

const keywordsSchema = z.object({ keywords: z.array(z.string()) });

export async function generateKeywords(text: string): Promise<string[]> {
  const prompt = `Extract 8-15 important keywords or short key phrases from the document text below, ordered from most to least central to the document. Respond with ONLY a JSON object of the exact shape {"keywords": string[]}.

DOCUMENT TEXT:
"""
${clampText(text)}
"""`;

  const result = await generateJson({ prompt, schema: keywordsSchema });
  return result.keywords;
}

// ---------------------------------------------------------------------------
// generateSuggestions — grammar / readability / formatting / tone / gaps
// ---------------------------------------------------------------------------

const suggestionItemJson = `{ "title": string, "detail": string, "severity": "low" | "medium" | "high" }`;

export async function generateSuggestions(text: string): Promise<Suggestions> {
  const prompt = `You are a professional editor reviewing a document's writing quality. The text may have come from OCR or PDF extraction, so ignore obvious scanning artifacts (stray characters, broken line wraps) rather than flagging them as grammar errors. Read the document text below and respond with ONLY a JSON object (no markdown, no commentary) matching exactly this shape:

{
  "grammar": ${suggestionItemJson}[],            // grammar, spelling, and punctuation issues actually present in the text
  "readability": ${suggestionItemJson}[],        // sentence-level clarity/complexity issues and how to fix them
  "formatting": ${suggestionItemJson}[],         // structure/organization/formatting suggestions
  "professionalTone": ${suggestionItemJson}[],   // tone and voice suggestions for a more polished, professional register
  "missingInformation": ${suggestionItemJson}[], // gaps, unclear references, or missing context/support
  "readabilityScore": number,   // 0-100 estimate of how easy the text is to read (higher = easier)
  "overallAssessment": string   // 2-3 plain-language sentences summarizing the writing quality
}

List at most 6 items per category, prioritizing the issues that matter most. Return an empty array for any category with nothing meaningful to flag - do not invent filler feedback.

DOCUMENT TEXT:
"""
${clampText(text)}
"""`;

  // qualityScore is filled in separately by generateQualityScore() (see the
  // /api/improvements route, which calls both and merges them) - this schema
  // covers everything else the prompt above asks for.
  const withoutScore = suggestionsSchema.omit({ qualityScore: true });
  const parsed = await generateJson({ prompt, schema: withoutScore });
  return { ...parsed, qualityScore: 0 };
}

// ---------------------------------------------------------------------------
// generateQualityScore — standalone overall quality score + rationale
// ---------------------------------------------------------------------------

const qualityScoreSchema = z.object({
  qualityScore: z.number().min(0).max(100),
  rationale: z.string(),
});

export async function generateQualityScore(
  text: string
): Promise<{ qualityScore: number; rationale: string }> {
  const prompt = `Evaluate the overall quality of the document text below, considering clarity, structure, completeness, and how well it achieves what it appears to set out to do. Respond with ONLY a JSON object of the exact shape {"qualityScore": number, "rationale": string} where qualityScore is 0-100 and rationale is one concise sentence explaining the score.

DOCUMENT TEXT:
"""
${clampText(text)}
"""`;

  return generateJson({ prompt, schema: qualityScoreSchema });
}

export type { SuggestionItem };
