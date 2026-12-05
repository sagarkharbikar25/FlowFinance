import { NextResponse } from "next/server";
import { errorResponse } from "@/server/lib/errors";
import { assertRateLimit } from "@/server/lib/ratelimit";
import { requireAuth } from "@/server/lib/auth";
import { conversionsService } from "@/server/services/conversions.service";

export async function POST(request: Request) {
  try {
    const { userId } = await requireAuth(request);
    assertRateLimit(`conversions-write:${userId}`, 20, 60_000);
    const body = await request.json();
    const { record, created } = await conversionsService.createConversion(body);
    return NextResponse.json({ data: record }, { status: created ? 201 : 200 });
  } catch (err) {
    return errorResponse(err);
  }
}
