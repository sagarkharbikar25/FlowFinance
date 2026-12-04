import { NextResponse } from "next/server";
import { errorResponse } from "@/server/lib/errors";
import { assertRateLimit } from "@/server/lib/ratelimit";
import { createServiceClient } from "@/server/lib/supabase-server";
import { redirectService } from "@/server/services/redirect.service";

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "unknown";
    const userAgent = request.headers.get("user-agent") ?? "unknown";

    assertRateLimit(`redirect:${ip}`, 30, 60_000);

    const { code } = await context.params;
    const serviceClient = createServiceClient();
    const targetUrl = await redirectService.resolveAndLogClick(
      serviceClient,
      code,
      { ip, userAgent }
    );

    return NextResponse.redirect(targetUrl, { status: 302 });
  } catch (err) {
    return errorResponse(err);
  }
}
