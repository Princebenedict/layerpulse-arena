import { NextResponse } from "next/server";
import { calculateResults, readSession } from "@/lib/store";

export async function GET() {
  const session = readSession();
  const results = calculateResults(session);
  return NextResponse.json({
    sessionName: session.sessionName,
    roundNumber: session.roundNumber,
    status: session.status,
    finalizedAt: session.finalizedAt,
    finalTxHash: session.finalTxHash,
    finalCountsHash: session.finalCountsHash,
    winningOptionsHash: session.winningOptionsHash,
    leaderboardHash: session.leaderboardHash,
    leaderboard: results.leaderboard.slice(0, 50),
    counts: session.status === "finalized" ? results.counts : []
  });
}
