import { NextResponse } from "next/server";
import { resetDemo } from "@/lib/db";
import type { ResetResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(): Promise<NextResponse> {
  try {
    const result: ResetResponse = resetDemo();
    return NextResponse.json(result, { status: 200, headers: NO_STORE });
  } catch (error) {
    console.error("POST /api/reset failed:", error);
    return NextResponse.json(
      { error: "Failed to reset demo" },
      { status: 500, headers: NO_STORE }
    );
  }
}
