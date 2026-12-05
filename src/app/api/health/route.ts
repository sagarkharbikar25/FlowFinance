import { NextResponse } from "next/server";
import { query } from "@/server/lib/db";

export async function GET() {
  try {
    await query("select 1 as ok");
    return NextResponse.json({ status: "ok", db: "connected" });
  } catch {
    return NextResponse.json(
      { status: "error", db: "unreachable" },
      { status: 503 }
    );
  }
}
