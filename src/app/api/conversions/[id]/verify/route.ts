import { NextResponse } from "next/server";
import { errorResponse } from "@/server/lib/errors";
import { requireAuth } from "@/server/lib/supabase-server";
import { conversionsService } from "@/server/services/conversions.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { supabase } = await requireAuth(request);
    const { id } = await context.params;
    const body = await request.json();
    const record = await conversionsService.verifyConversion(
      supabase,
      id,
      body
    );
    return NextResponse.json({ data: record });
  } catch (err) {
    return errorResponse(err);
  }
}
