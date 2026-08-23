import { z } from "zod";

// ---------------------------------------------------------------------------
// Upload / source document
// ---------------------------------------------------------------------------

export const SUPPORTED_MIME_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export type SupportedMimeType = (typeof SUPPORTED_MIME_TYPES)[number];

export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25MB

export type SourceKind = "pdf" | "image";

export interface ExtractedDocument {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  sourceKind: SourceKind;
  text: string;
  pageCount?: number;
  wordCount: number;
  createdAt: string; // ISO timestamp
}

export const extractedDocumentSchema = z.object({
  id: z.string(),
  fileName: z.string(),
  fileSize: z.number(),
  mimeType: z.string(),
  sourceKind: z.enum(["pdf", "image"]),
  text: z.string().min(1, "Document text is empty"),
  pageCount: z.number().optional(),
  wordCount: z.number(),
  createdAt: z.string(),
});

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------

export type SummaryLength = "short" | "medium" | "long";

export const summaryLengthSchema = z.enum(["short", "medium", "long"]);

export const summarySchema = z.object({
  short: z.string(),
  medium: z.string(),
  long: z.string(),
  mainIdeas: z.array(z.string()),
  keyPoints: z.array(z.string()),
  actionItems: z.array(z.string()),
  keywords: z.array(z.string()),
  topics: z.array(z.string()),
  confidenceScore: z.number().min(0).max(100),
});

export type Summary = z.infer<typeof summarySchema>;

export interface SummaryResult {
  documentId: string;
  summary: Summary;
  readingTimeMinutes: number;
  wordCount: number;
  generatedAt: string;
}

// ---------------------------------------------------------------------------
// Improvement suggestions
// ---------------------------------------------------------------------------

export const suggestionItemSchema = z.object({
  title: z.string(),
  detail: z.string(),
  severity: z.enum(["low", "medium", "high"]),
});

export type SuggestionItem = z.infer<typeof suggestionItemSchema>;

export const suggestionsSchema = z.object({
  grammar: z.array(suggestionItemSchema),
  readability: z.array(suggestionItemSchema),
  formatting: z.array(suggestionItemSchema),
  professionalTone: z.array(suggestionItemSchema),
  missingInformation: z.array(suggestionItemSchema),
  readabilityScore: z.number().min(0).max(100),
  qualityScore: z.number().min(0).max(100),
  overallAssessment: z.string(),
});

export type Suggestions = z.infer<typeof suggestionsSchema>;

export interface SuggestionsResult {
  documentId: string;
  suggestions: Suggestions;
  generatedAt: string;
}

// ---------------------------------------------------------------------------
// History
// ---------------------------------------------------------------------------

export interface HistoryEntry {
  id: string;
  fileName: string;
  sourceKind: SourceKind;
  wordCount: number;
  qualityScore?: number;
  createdAt: string;
  document: ExtractedDocument;
  summaryResult?: SummaryResult;
  suggestionsResult?: SuggestionsResult;
}

// ---------------------------------------------------------------------------
// API request/response schemas
// ---------------------------------------------------------------------------

export const summaryRequestSchema = z.object({
  document: extractedDocumentSchema,
});

export const improvementsRequestSchema = z.object({
  document: extractedDocumentSchema,
});

export interface ApiError {
  error: string;
  detail?: string;
}
