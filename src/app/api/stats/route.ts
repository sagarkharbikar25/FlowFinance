import { NextResponse } from "next/server";
import { errorResponse } from "@/server/lib/errors";
import { requireAuth } from "@/server/lib/auth";
import { statsService } from "@/server/services/stats.service";

export async function GET(request: Request) {
  try {
    await requireAuth(request);
    const stats = await statsService.getStats();
    return NextResponse.json({ data: stats });
  } catch (err) {
    return errorResponse(err);
  }
}
