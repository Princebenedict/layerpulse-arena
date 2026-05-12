import { NextResponse } from "next/server";
import { submitAnswer } from "@/lib/store";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const player = submitAnswer(String(body.playerId), String(body.questionId), String(body.optionId));
    return NextResponse.json({ player });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
