import { NextResponse } from "next/server";
import { getFeed } from "@/lib/repo";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(): Promise<NextResponse> {
  try {
    const data = getFeed();
    return NextResponse.json(data, { status: 200, headers: NO_STORE });
  } catch (error) {
    console.error("GET /api/feed failed:", error);
    return NextResponse.json(
      { error: "Failed to load feed" },
      { status: 500, headers: NO_STORE }
    );
  }
}
