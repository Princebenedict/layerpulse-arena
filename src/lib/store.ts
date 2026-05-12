import fs from "node:fs";
import path from "node:path";
import { hashJson, makeId } from "./crypto";
import { fallbackQuestions, generateFreshQuestions } from "./questionFactory";
import type { LeaderboardRow, Player, Session, SessionStatus } from "./types";

const dataDir = path.join(process.cwd(), "data");
const dataFile = path.join(dataDir, "session.json");

function emptySession(): Session {
  const questions = fallbackQuestions();
  return {
    sessionName: "LayerPulse Arena",
    roundNumber: 1,
    accessCode: process.env.SESSION_ACCESS_CODE || "GENPULSE",
    status: "waiting",
    timerSeconds: 25,
    createdAt: new Date().toISOString(),
    questions,
    questionSetHash: hashJson(questions),
    players: []
  };
}

export function readSession(): Session {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(dataFile)) {
    const session = emptySession();
    fs.writeFileSync(dataFile, JSON.stringify(session, null, 2));
    return session;
  }
  const session = JSON.parse(fs.readFileSync(dataFile, "utf8")) as Session;
  if (!session.questions?.length) {
    session.questions = fallbackQuestions();
    session.questionSetHash = hashJson(session.questions);
    writeSession(session);
  }
  return session;
}

export function writeSession(session: Session) {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify(session, null, 2));
}

export function requireAdmin(token: string | null) {
  const expected = process.env.ADMIN_TOKEN || "change-this-admin-password";
  if (!token || token !== expected) {
    throw new Error("Unauthorized admin request");
  }
}

export function publicSession(session = readSession()) {
  return {
    sessionName: session.sessionName,
    roundNumber: session.roundNumber,
    status: session.status,
    timerSeconds: session.timerSeconds,
    createdAt: session.createdAt,
    startedAt: session.startedAt,
    finalizedAt: session.finalizedAt,
    finalTxHash: session.finalTxHash,
    questionSetHash: session.questionSetHash,
    finalCountsHash: session.finalCountsHash,
    winningOptionsHash: session.winningOptionsHash,
    leaderboardHash: session.leaderboardHash,
    totalPlayers: session.players.length,
    completedPlayers: session.players.filter((player) => player.completedAt).length,
    questions: session.questions
  };
}

export async function upsertSession(input: {
  sessionName: string;
  roundNumber: number;
  accessCode: string;
  timerSeconds: number;
  status?: SessionStatus;
  sourceUrls?: string[];
}) {
  const questions = await generateFreshQuestions(input.sourceUrls);
  const session: Session = {
    sessionName: input.sessionName,
    roundNumber: input.roundNumber,
    accessCode: input.accessCode,
    status: input.status || "waiting",
    timerSeconds: input.timerSeconds,
    createdAt: new Date().toISOString(),
    questions,
    questionSetHash: hashJson(questions),
    players: []
  };
  writeSession(session);
  return session;
}

export function setStatus(status: SessionStatus) {
  const session = readSession();
  session.status = status;
  if (status === "live" && !session.startedAt) session.startedAt = new Date().toISOString();
  writeSession(session);
  return session;
}

export function joinSession(username: string, accessCode: string) {
  const session = readSession();
  if (session.status === "closed" || session.status === "finalized") {
    throw new Error("This session is closed");
  }
  if (accessCode.trim().toLowerCase() !== session.accessCode.trim().toLowerCase()) {
    throw new Error("Wrong session access code");
  }

  const cleanName = username.trim().replace(/\s+/g, " ").slice(0, 40);
  if (!cleanName) throw new Error("Discord username is required");

  const existing = session.players.find(
    (player) => player.username.toLowerCase() === cleanName.toLowerCase()
  );
  if (existing) return existing;

  const player: Player = {
    id: makeId(`${cleanName}:${session.sessionName}:${session.roundNumber}`),
    username: cleanName,
    joinedAt: new Date().toISOString(),
    answers: {}
  };

  session.players.push(player);
  writeSession(session);
  return player;
}

export function submitAnswer(playerId: string, questionId: string, optionId: string) {
  const session = readSession();
  if (session.status !== "live") throw new Error("Session is not live");

  const player = session.players.find((item) => item.id === playerId);
  if (!player) throw new Error("Player not found");
  if (player.answers[questionId]) throw new Error("Answer already locked");

  const question = session.questions.find((item) => item.id === questionId);
  if (!question) throw new Error("Question not found");
  if (!question.options.some((option) => option.id === optionId)) {
    throw new Error("Invalid answer option");
  }

  player.answers[questionId] = optionId;
  if (Object.keys(player.answers).length === session.questions.length) {
    player.completedAt = new Date().toISOString();
  }

  writeSession(session);
  return player;
}

export function calculateResults(session = readSession()) {
  const counts = session.questions.map((question) => {
    const optionCounts = Object.fromEntries(question.options.map((option) => [option.id, 0]));
    for (const player of session.players) {
      const answer = player.answers[question.id];
      if (answer && optionCounts[answer] !== undefined) optionCounts[answer] += 1;
    }
    const max = Math.max(...Object.values(optionCounts));
    const winners = Object.entries(optionCounts)
      .filter(([, count]) => count === max && max > 0)
      .map(([optionId]) => optionId);
    return { questionId: question.id, optionCounts, winners };
  });

  const leaderboard: LeaderboardRow[] = session.players
    .map((player) => {
      const points: Record<string, number> = {};
      let score = 0;
      for (const result of counts) {
        const earned = result.winners.includes(player.answers[result.questionId]) ? 1 : 0;
        points[result.questionId] = earned;
        score += earned;
      }
      return {
        rank: 0,
        username: player.username,
        score,
        completed: Boolean(player.completedAt),
        answers: player.answers,
        points
      };
    })
    .sort((a, b) => b.score - a.score || a.username.localeCompare(b.username))
    .map((row, index) => ({ ...row, rank: index + 1 }));

  return {
    counts,
    leaderboard,
    finalCountsHash: hashJson(counts),
    winningOptionsHash: hashJson(counts.map((item) => ({ questionId: item.questionId, winners: item.winners }))),
    leaderboardHash: hashJson(leaderboard)
  };
}

export function finalizeSession(txHash?: string) {
  const session = readSession();
  const results = calculateResults(session);
  session.status = "finalized";
  session.finalizedAt = new Date().toISOString();
  session.finalTxHash = txHash;
  session.finalCountsHash = results.finalCountsHash;
  session.winningOptionsHash = results.winningOptionsHash;
  session.leaderboardHash = results.leaderboardHash;
  writeSession(session);
  return { session, results };
}

export function buildCsv() {
  const session = readSession();
  const { leaderboard } = calculateResults(session);
  const header = [
    "rank",
    "discord_username",
    "score",
    "completed",
    "session_name",
    "round_number",
    ...session.questions.map((question) => `${question.id}_answer`),
    ...session.questions.map((question) => `${question.id}_point`)
  ];
  const rows = leaderboard.map((row) => [
    row.rank,
    row.username,
    row.score,
    row.completed ? "yes" : "no",
    session.sessionName,
    session.roundNumber,
    ...session.questions.map((question) => row.answers[question.id] || ""),
    ...session.questions.map((question) => row.points[question.id] || 0)
  ]);

  return [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");
}
