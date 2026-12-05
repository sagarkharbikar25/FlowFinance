import { NextResponse } from "next/server";
import { errorResponse } from "@/server/lib/errors";
import { requireAuth } from "@/server/lib/auth";
import { leadsService } from "@/server/services/leads.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth(request);
    const { id } = await context.params;
    const body = await request.json();
    const lead = await leadsService.updateLead(id, body);
    return NextResponse.json({ data: lead });
  } catch (err) {
    return errorResponse(err);
  }
}
