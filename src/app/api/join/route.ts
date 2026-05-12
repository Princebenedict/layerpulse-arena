import { NextResponse } from "next/server";
import { joinSession } from "@/lib/store";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const player = joinSession(String(body.username || ""), String(body.accessCode || ""));
    return NextResponse.json({ player });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
