"use client";

import { useEffect, useMemo, useState } from "react";
import type { Player, Question } from "@/lib/types";

type PublicSession = {
  sessionName: string;
  roundNumber: number;
  status: string;
  timerSeconds: number;
  totalPlayers: number;
  completedPlayers: number;
  questions: Question[];
  finalTxHash?: string;
  finalCountsHash?: string;
  winningOptionsHash?: string;
  leaderboardHash?: string;
};

type Leaderboard = {
  leaderboard: Array<{ rank: number; username: string; score: number; completed: boolean }>;
  counts: Array<{ questionId: string; winners: string[]; optionCounts: Record<string, number> }>;
};

function seededShuffle<T>(items: T[], seed: string) {
  const copy = [...items];
  let value = Array.from(seed).reduce((total, char) => total + char.charCodeAt(0), 0) || 7;
  for (let index = copy.length - 1; index > 0; index -= 1) {
    value = (value * 9301 + 49297) % 233280;
    const swap = value % (index + 1);
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

export default function Home() {
  const [session, setSession] = useState<PublicSession | null>(null);
  const [leaderboard, setLeaderboard] = useState<Leaderboard | null>(null);
  const [player, setPlayer] = useState<Player | null>(null);
  const [username, setUsername] = useState("");
  const [accessCode, setAccessCode] = useState("GENPULSE");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [notice, setNotice] = useState("");

  async function load() {
    const [sessionRes, boardRes] = await Promise.all([fetch("/api/session"), fetch("/api/leaderboard")]);
    setSession(await sessionRes.json());
    setLeaderboard(await boardRes.json());
  }

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const questions = useMemo(() => {
    if (!session) return [];
    return player ? seededShuffle(session.questions, player.id) : session.questions;
  }, [session, player]);

  const activeQuestion = questions[questionIndex];
  const shuffledOptions = useMemo(() => {
    if (!activeQuestion || !player) return activeQuestion?.options || [];
    return seededShuffle(activeQuestion.options, `${player.id}:${activeQuestion.id}`);
  }, [activeQuestion, player]);

  async function join() {
    setNotice("");
    const res = await fetch("/api/join", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username, accessCode })
    });
    const data = await res.json();
    if (!res.ok) return setNotice(data.error);
    setPlayer(data.player);
    setNotice("You are in. Answers lock as soon as you choose.");
  }

  async function answer(optionId: string) {
    if (!player || !activeQuestion) return;
    setNotice("");
    const res = await fetch("/api/answer", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ playerId: player.id, questionId: activeQuestion.id, optionId })
    });
    const data = await res.json();
    if (!res.ok) return setNotice(data.error);
    setPlayer(data.player);
    if (questionIndex < questions.length - 1) setQuestionIndex((current) => current + 1);
    else setNotice("Submitted. Wait for the admin to finalize consensus.");
    load();
  }

  const answeredCount = player ? Object.keys(player.answers).length : 0;
  const playerScore = leaderboard?.leaderboard.find((row) => row.username === player?.username);

  return (
    <main>
      <section className="hero">
        <nav className="nav">
          <div className="brand">
            <span className="brandMark">LP</span>
            <span>LayerPulse Arena</span>
          </div>
          <div className="statusPill">{session?.status || "loading"}</div>
        </nav>

        <div className="heroGrid">
          <div className="heroCopy">
            <p className="eyebrow">GenLayer-powered consensus game</p>
            <h1>Win by predicting the crowd.</h1>
            <p>
              A fast social prediction game where final results are hashed and recorded as
              verifiable GenLayer proof.
            </p>
            <div className="metrics">
              <span>{session?.totalPlayers || 0} players</span>
              <span>{session?.completedPlayers || 0} completed</span>
              <span>Round {session?.roundNumber || 1}</span>
            </div>
          </div>

          <div className="proofPanel">
            <span>Proof layer</span>
            <strong>{session?.finalTxHash ? "GenLayer proof submitted" : "Ready for final proof"}</strong>
            <code>{session?.leaderboardHash || "leaderboard hash appears after finalization"}</code>
          </div>
        </div>
      </section>

      {notice && <div className="notice">{notice}</div>}

      <section className="workspace">
        <div className="gamePanel">
          {!player ? (
            <div className="panelInner">
              <p className="eyebrow">Player entry</p>
              <h2>Join the active session</h2>
              <label>
                Discord username
                <input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="yourname#0000" />
              </label>
              <label>
                Session access code
                <input value={accessCode} onChange={(event) => setAccessCode(event.target.value)} />
              </label>
              <button className="primary" onClick={join}>Join game</button>
            </div>
          ) : session?.status !== "live" && session?.status !== "finalized" ? (
            <div className="panelInner waitingState">
              <p className="eyebrow">You are in</p>
              <h2>Welcome, {player.username}</h2>
              <p className="muted">
                Congrats, your spot is locked for Round {session?.roundNumber || 1}. Please wait here until the admin starts the round.
              </p>
              <div className="waitCard">
                <span>Current status</span>
                <strong>{session?.status || "waiting"}</strong>
              </div>
            </div>
          ) : session?.status === "finalized" ? (
            <div className="panelInner">
              <p className="eyebrow">Your result</p>
              <h2>{playerScore ? `${playerScore.score} / 20 points` : "Finalized"}</h2>
              <p className="muted">
                {playerScore ? `Rank #${playerScore.rank}. Consensus choices are now public.` : "Refresh leaderboard for your rank."}
              </p>
              <button className="primary" onClick={() => setQuestionIndex(0)}>Review questions</button>
            </div>
          ) : (
            <div className="panelInner">
              <div className="questionTop">
                <span>Question {Math.min(questionIndex + 1, questions.length)} / {questions.length}</span>
                <span>{activeQuestion?.difficulty}</span>
              </div>
              <h2>{activeQuestion?.prompt}</h2>
              {session?.status !== "live" && <p className="muted">Waiting for admin to start the round.</p>}
              <div className="options">
                {shuffledOptions.map((option) => (
                  <button
                    key={option.id}
                    disabled={session?.status !== "live" || Boolean(player.answers[activeQuestion.id])}
                    onClick={() => answer(option.id)}
                  >
                    {option.text}
                  </button>
                ))}
              </div>
              <div className="progressBar">
                <span className={`progressStep${Math.min(answeredCount, 20)}`} />
              </div>
            </div>
          )}
        </div>

        <aside className="leaderboard">
          <div className="sectionTitle">
            <p className="eyebrow">Public board</p>
            <h2>Top players</h2>
          </div>
          <div className="rows">
            {(leaderboard?.leaderboard || []).slice(0, 10).map((row) => (
              <div className="row" key={row.username}>
                <span>#{row.rank}</span>
                <strong>{row.username}</strong>
                <em>{row.score}</em>
              </div>
            ))}
            {!leaderboard?.leaderboard.length && <p className="muted">No players yet.</p>}
          </div>
        </aside>
      </section>
    </main>
  );
}
