import { NextResponse } from "next/server";
import { buildCsv, requireAdmin } from "@/lib/store";

export async function GET(request: Request) {
  try {
    requireAdmin(request.headers.get("x-admin-token"));
    return new NextResponse(buildCsv(), {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": "attachment; filename=layerpulse-leaderboard.csv"
      }
    });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 401 });
  }
}
