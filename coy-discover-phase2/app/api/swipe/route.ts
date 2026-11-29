import { NextResponse } from "next/server";
import { recordSwipe } from "@/lib/repo";
import type { SwipeDirection } from "@/lib/types";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

function isValidDirection(value: unknown): value is SwipeDirection {
  return value === "like" || value === "pass";
}

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON body" },
      { status: 400, headers: NO_STORE }
    );
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Request body must be a JSON object" },
      { status: 400, headers: NO_STORE }
    );
  }

  const { targetId, direction } = body as Record<string, unknown>;

  if (typeof targetId !== "string" || !isValidDirection(direction)) {
    return NextResponse.json(
      { error: "Invalid targetId or direction" },
      { status: 400, headers: NO_STORE }
    );
  }

  try {
    const result = recordSwipe(targetId, direction);
    return NextResponse.json(result, { status: 200, headers: NO_STORE });
  } catch (error) {
    console.error("POST /api/swipe failed:", error);
    return NextResponse.json(
      { error: "Failed to record swipe" },
      { status: 500, headers: NO_STORE }
    );
  }
}
