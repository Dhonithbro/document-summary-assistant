import type {
  ExtractedDocument,
  SummaryResult,
  SuggestionsResult,
  HistoryEntry,
  ApiError,
} from "@/types";

async function parseOrThrow<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message = (body as ApiError | null)?.error ?? `Request failed (${response.status})`;
    throw new Error(message);
  }
  return body as T;
}

/** POST /api/extract - server-side PDF text extraction. */
export async function extractPdfText(
  file: File
): Promise<{ text: string; pageCount: number; wordCount: number }> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch("/api/extract", { method: "POST", body: formData });
  return parseOrThrow(response);
}

/** POST /api/summary - generate the AI summary for an extracted document. */
export async function requestSummary(document: ExtractedDocument): Promise<SummaryResult> {
  const response = await fetch("/api/summary", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ document }),
  });
  return parseOrThrow(response);
}

/** POST /api/improvements - generate writing-quality suggestions + score. */
export async function requestImprovements(document: ExtractedDocument): Promise<SuggestionsResult> {
  const response = await fetch("/api/improvements", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ document }),
  });
  return parseOrThrow(response);
}

/** GET /api/history */
export async function fetchHistory(): Promise<HistoryEntry[]> {
  const response = await fetch("/api/history", { cache: "no-store" });
  const body = await parseOrThrow<{ entries: HistoryEntry[] }>(response);
  return body.entries;
}

/** DELETE /api/history?id=... (omit id to clear everything) */
export async function deleteHistoryEntry(id?: string): Promise<void> {
  const url = id ? `/api/history?id=${encodeURIComponent(id)}` : "/api/history";
  const response = await fetch(url, { method: "DELETE" });
  await parseOrThrow(response);
}
