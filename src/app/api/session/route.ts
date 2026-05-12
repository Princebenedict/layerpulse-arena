import { NextResponse } from "next/server";
import { publicSession, readSession, requireAdmin, setStatus, upsertSession } from "@/lib/store";

export async function GET() {
  return NextResponse.json(publicSession());
}

export async function POST(request: Request) {
  try {
    requireAdmin(request.headers.get("x-admin-token"));
    const body = await request.json();
    const session = await upsertSession({
      sessionName: String(body.sessionName || "LayerPulse Arena"),
      roundNumber: Number(body.roundNumber || 1),
      accessCode: String(body.accessCode || process.env.SESSION_ACCESS_CODE || "GENPULSE"),
      timerSeconds: Number(body.timerSeconds || 25),
      status: "waiting",
      sourceUrls: Array.isArray(body.sourceUrls)
        ? body.sourceUrls.map(String)
        : String(body.sourceUrls || "")
            .split(/\r?\n|,/)
            .map((url) => url.trim())
            .filter(Boolean)
    });
    return NextResponse.json(publicSession(session));
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  try {
    requireAdmin(request.headers.get("x-admin-token"));
    const body = await request.json();
    const session = setStatus(body.status);
    return NextResponse.json(publicSession(session));
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
