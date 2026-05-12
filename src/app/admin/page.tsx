"use client";

import { useEffect, useState } from "react";

type AdminSession = {
  sessionName: string;
  roundNumber: number;
  status: string;
  totalPlayers: number;
  completedPlayers: number;
  questionSetHash: string;
  finalTxHash?: string;
  finalCountsHash?: string;
  winningOptionsHash?: string;
  leaderboardHash?: string;
};

export default function AdminPage() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [notice, setNotice] = useState("");
  const [adminToken, setAdminToken] = useState("");
  const [adminForm, setAdminForm] = useState({
    sessionName: "LayerPulse Arena",
    roundNumber: 1,
    accessCode: "GENPULSE",
    timerSeconds: 25,
    sourceUrls: [
      "https://docs.genlayer.com/developers",
      "https://docs.genlayer.com/developers/intelligent-contracts/features/calling-llms",
      "https://docs.genlayer.com/developers/intelligent-contracts/features/web-access",
      "https://blog.genlayer.com",
      "https://x.com/GenLayer",
      "https://discord.com/invite/genlayer"
    ].join("\n")
  });

  async function load() {
    const res = await fetch("/api/session");
    const data = await res.json();
    setSession(data);
    setAdminForm((current) => ({
      ...current,
      sessionName: data.sessionName || current.sessionName,
      roundNumber: data.roundNumber || current.roundNumber,
      timerSeconds: data.timerSeconds || current.timerSeconds
    }));
  }

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 5000);
    return () => window.clearInterval(timer);
  }, []);

  async function createSession() {
    setNotice("");
    const res = await fetch("/api/session", {
      method: "POST",
      headers: { "content-type": "application/json", "x-admin-token": adminToken },
      body: JSON.stringify(adminForm)
    });
    const data = await res.json();
    if (!res.ok) return setNotice(data.error);
    setSession(data);
    setNotice("New session created with fresh GenLayer, online, and mind-twister questions.");
  }

  async function setStatus(status: string) {
    setNotice("");
    const res = await fetch("/api/session", {
      method: "PATCH",
      headers: { "content-type": "application/json", "x-admin-token": adminToken },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (!res.ok) return setNotice(data.error);
    setSession(data);
    setNotice(`Session is now ${status}.`);
  }

  async function finalize() {
    setNotice("Finalizing results and sending proof when GenLayer is configured...");
    const res = await fetch("/api/finalize", {
      method: "POST",
      headers: { "x-admin-token": adminToken }
    });
    const data = await res.json();
    if (!res.ok) return setNotice(data.error);
    setNotice(data.genlayer.message);
    load();
  }

  async function exportCsv() {
    setNotice("");
    const res = await fetch("/api/export", { headers: { "x-admin-token": adminToken } });
    if (!res.ok) return setNotice("Admin token is wrong.");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "layerpulse-leaderboard.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main>
      <section className="hero adminHero">
        <nav className="nav">
          <div className="brand">
            <span className="brandMark">LP</span>
            <span>LayerPulse Admin</span>
          </div>
          <a className="navLink" href="/">Player view</a>
        </nav>
        <div className="heroGrid">
          <div className="heroCopy">
            <p className="eyebrow">Private control room</p>
            <h1>Run the round.</h1>
            <p>Create the session, start gameplay, close voting, finalize GenLayer proof, and export the leaderboard.</p>
          </div>
          <div className="proofPanel">
            <span>Live status</span>
            <strong>{session?.status || "loading"}</strong>
            <code>{session?.leaderboardHash || session?.questionSetHash || "waiting for session"}</code>
          </div>
        </div>
      </section>

      {notice && <div className="notice">{notice}</div>}

      <section className="admin adminPagePanel">
        <div>
          <p className="eyebrow">Admin access</p>
          <h2>Control session</h2>
        </div>

        <div className="adminGrid">
          <label>
            Admin token
            <input type="password" value={adminToken} onChange={(event) => setAdminToken(event.target.value)} />
          </label>
          <label>
            Session name
            <input value={adminForm.sessionName} onChange={(event) => setAdminForm({ ...adminForm, sessionName: event.target.value })} />
          </label>
          <label>
            Round number
            <input type="number" value={adminForm.roundNumber} onChange={(event) => setAdminForm({ ...adminForm, roundNumber: Number(event.target.value) })} />
          </label>
          <label>
            Access code
            <input value={adminForm.accessCode} onChange={(event) => setAdminForm({ ...adminForm, accessCode: event.target.value })} />
          </label>
        </div>

        <label className="wideField">
          Fresh question source URLs, one per line
          <textarea
            value={adminForm.sourceUrls}
            onChange={(event) => setAdminForm({ ...adminForm, sourceUrls: event.target.value })}
            rows={5}
          />
        </label>

        <div className="statsGrid">
          <div>
            <span>Players</span>
            <strong>{session?.totalPlayers || 0}</strong>
          </div>
          <div>
            <span>Completed</span>
            <strong>{session?.completedPlayers || 0}</strong>
          </div>
          <div>
            <span>Round</span>
            <strong>{session?.roundNumber || 1}</strong>
          </div>
        </div>

        <div className="hashNote">
          <span>Question set hash</span>
          <code>{session?.questionSetHash || "Create a session to generate questions"}</code>
        </div>

        <div className="adminActions">
          <button onClick={createSession}>Create fresh mixed round</button>
          <button onClick={() => setStatus("live")}>Start</button>
          <button onClick={() => setStatus("paused")}>Pause</button>
          <button onClick={() => setStatus("closed")}>Close</button>
          <button className="primary" onClick={finalize}>Finalize proof</button>
          <button onClick={exportCsv}>Export CSV</button>
        </div>
      </section>
    </main>
  );
}
