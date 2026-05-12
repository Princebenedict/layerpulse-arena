import { NextResponse } from "next/server";
import { calculateResults, finalizeSession, requireAdmin } from "@/lib/store";
import { submitFinalProofToGenLayer } from "@/lib/genlayer";

export async function POST(request: Request) {
  try {
    requireAdmin(request.headers.get("x-admin-token"));
    const proof = calculateResults();
    const genlayer = await submitFinalProofToGenLayer(proof);
    const finalized = finalizeSession(genlayer.txHash || undefined);
    return NextResponse.json({ ...finalized, genlayer });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
