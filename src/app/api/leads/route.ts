import { NextResponse } from "next/server";
import { errorResponse } from "@/server/lib/errors";
import { assertRateLimit } from "@/server/lib/ratelimit";
import { requireAuth } from "@/server/lib/supabase-server";
import { leadsService } from "@/server/services/leads.service";

export async function POST(request: Request) {
  try {
    const { supabase, userId } = await requireAuth(request);
    assertRateLimit(`leads-write:${userId}`, 30, 60_000);
    const body = await request.json();
    const lead = await leadsService.createLead(supabase, userId, body);
    return NextResponse.json({ data: lead }, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function GET(request: Request) {
  try {
    const { supabase } = await requireAuth(request);
    const { searchParams } = new URL(request.url);
    const result = await leadsService.listLeads(supabase, {
      status: searchParams.get("status"),
      page: searchParams.get("page"),
      limit: searchParams.get("limit"),
    });
    return NextResponse.json({
      data: result.items,
      meta: { total: result.total, page: result.page, limit: result.limit },
    });
  } catch (err) {
    return errorResponse(err);
  }
}
