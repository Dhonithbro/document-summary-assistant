import { NextRequest, NextResponse } from "next/server";
import { extractTextFromPdf, PdfExtractionError } from "@/lib/pdf";
import { countWords } from "@/lib/utils";
import { MAX_FILE_SIZE_BYTES } from "@/types";
import type { ApiError } from "@/types";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json<ApiError>(
      { error: "Couldn't read the upload. Please try selecting the file again." },
      { status: 400 }
    );
  }

  try {
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json<ApiError>({ error: "No file was uploaded." }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json<ApiError>(
        { error: "Only PDF files can be sent to this endpoint - images are OCR'd in the browser." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json<ApiError>(
        { error: `This file is too large. The limit is ${MAX_FILE_SIZE_BYTES / (1024 * 1024)}MB.` },
        { status: 413 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const { text, pageCount } = await extractTextFromPdf(buffer);

    return NextResponse.json({
      text,
      pageCount,
      wordCount: countWords(text),
    });
  } catch (error) {
    if (error instanceof PdfExtractionError) {
      return NextResponse.json<ApiError>({ error: error.message }, { status: 422 });
    }
    console.error("[/api/extract]", error);
    return NextResponse.json<ApiError>(
      { error: "Something went wrong while reading this file. Please try again." },
      { status: 500 }
    );
  }
}
