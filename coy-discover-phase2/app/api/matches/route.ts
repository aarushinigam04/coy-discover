import { NextResponse } from "next/server";
import { getMatches } from "@/lib/repo";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(): Promise<NextResponse> {
  try {
    const data = getMatches();
    return NextResponse.json(data, { status: 200, headers: NO_STORE });
  } catch (error) {
    console.error("GET /api/matches failed:", error);
    return NextResponse.json(
      { error: "Failed to load matches" },
      { status: 500, headers: NO_STORE }
    );
  }
}
