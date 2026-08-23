import { PDFParse } from "pdf-parse";

export interface PdfExtractionResult {
  text: string;
  pageCount: number;
}

export class PdfExtractionError extends Error {
  constructor(message: string, public cause?: unknown) {
    super(message);
    this.name = "PdfExtractionError";
  }
}

/**
 * Extract text from a PDF buffer, preserving page breaks as double newlines
 * so downstream word-count / reading-time math stays sane.
 */
export async function extractTextFromPdf(buffer: Buffer): Promise<PdfExtractionResult> {
  let parser: PDFParse | null = null;
  try {
    parser = new PDFParse({ data: buffer });
    const result = await parser.getText();

    const text = result.text?.trim() ?? "";
    if (!text) {
      throw new PdfExtractionError(
        "No extractable text was found in this PDF. It may be a scanned image - try converting pages to PNG/JPEG and uploading those for OCR instead."
      );
    }

    return {
      text,
      pageCount: result.pages?.length ?? result.total ?? 1,
    };
  } catch (error) {
    if (error instanceof PdfExtractionError) throw error;
    throw new PdfExtractionError("This PDF couldn't be read. It may be corrupted or password-protected.", error);
  } finally {
    await parser?.destroy();
  }
}
