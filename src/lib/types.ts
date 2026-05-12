export type Option = {
  id: string;
  text: string;
};

export type Question = {
  id: string;
  difficulty: "simple" | "medium" | "hard";
  prompt: string;
  options: Option[];
  sourceTopic?: string;
};

export type Player = {
  id: string;
  username: string;
  joinedAt: string;
  completedAt?: string;
  answers: Record<string, string>;
};

export type SessionStatus = "waiting" | "live" | "paused" | "closed" | "finalized";

export type Session = {
  sessionName: string;
  roundNumber: number;
  accessCode: string;
  status: SessionStatus;
  timerSeconds: number;
  createdAt: string;
  startedAt?: string;
  finalizedAt?: string;
  finalTxHash?: string;
  questionSetHash: string;
  questions: Question[];
  finalCountsHash?: string;
  winningOptionsHash?: string;
  leaderboardHash?: string;
  players: Player[];
};

export type LeaderboardRow = {
  rank: number;
  username: string;
  score: number;
  completed: boolean;
  answers: Record<string, string>;
  points: Record<string, number>;
};
