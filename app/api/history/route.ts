import { NextRequest, NextResponse } from "next/server";
import { historyStore } from "@/lib/storage";
import type { ApiError } from "@/types";

export const runtime = "nodejs";

export async function GET() {
  try {
    const entries = await historyStore.list();
    return NextResponse.json({ entries });
  } catch (error) {
    console.error("[/api/history GET]", error);
    return NextResponse.json<ApiError>({ error: "Couldn't load history." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get("id");
    if (id) {
      await historyStore.remove(id);
    } else {
      await historyStore.clear();
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[/api/history DELETE]", error);
    return NextResponse.json<ApiError>({ error: "Couldn't delete history." }, { status: 500 });
  }
}
