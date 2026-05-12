import { QUESTIONS } from "./questions";
import type { Question } from "./types";

type Topic = {
  title: string;
  source: string;
  kind: "genlayer" | "online" | "mind";
};

const defaultSourceUrls = [
  "https://docs.genlayer.com/",
  "https://docs.genlayer.com/developers",
  "https://docs.genlayer.com/developers/intelligent-contracts/introduction",
  "https://docs.genlayer.com/developers/intelligent-contracts/features/calling-llms",
  "https://docs.genlayer.com/developers/intelligent-contracts/features/web-access",
  "https://docs.genlayer.com/developers/decentralized-applications/genlayer-js",
  "https://blog.genlayer.com"
];

const genLayerFallbackTopics: Topic[] = [
  "GenLayer Intelligent Contracts",
  "validators reaching consensus on AI-generated answers",
  "contracts that can read live web data",
  "LLM calls inside Python smart contracts",
  "verifiable AI outcomes for community apps",
  "GenLayerJS transactions and finalized receipts",
  "Optimistic Democracy",
  "decentralized apps that need human-like judgment",
  "AI-generated questions validated by contract rules",
  "leaderboard proof stored after a live event"
].map((title) => ({ title, source: "GenLayer fallback", kind: "genlayer" }));

const mindTwisterTopics: Topic[] = [
  "a door that opens only when most people lie about wanting it open",
  "a room where every mirror shows the choice you almost made",
  "an AI that can answer one question but forgets one person every time",
  "a city where votes count more when voters change their minds",
  "a prize that becomes smaller when people agree too quickly",
  "a group chat where the quietest person is usually correct",
  "a game where the fairest rule feels unfair to the winner",
  "a future where memories can be verified but feelings cannot",
  "a button that helps everyone except the person pressing it",
  "a leaderboard that rewards predicting regret instead of confidence",
  "a prediction market for dreams people had last night",
  "a public vote where the losing side writes the final explanation",
  "a social network that hides every post people agree with too fast",
  "an event where the crowd must choose between truth and peace",
  "a wallet that reveals your best decision but not your worst one",
  "a game round where copying someone might make both players lose",
  "a world where being early is suspicious and being late is wise",
  "a contract that judges vibes but must prove why",
  "a community where jokes are governance proposals",
  "a challenge where the safest answer is never the most popular"
].map((title) => ({ title, source: "mind twist bank", kind: "mind" }));

const generalFallbackTopics: Topic[] = [
  "AI agents entering everyday group decisions",
  "public trust in online screenshots",
  "creator communities choosing fair rewards",
  "privacy versus convenience in social apps",
  "open-source security after a viral bug",
  "a live hackathon with one unexpected rule",
  "digital identity for online games",
  "a community event with anonymous voting",
  "the future of remote teams",
  "a strange new internet trend"
].map((title) => ({ title, source: "general fallback", kind: "online" }));

function cleanTopic(title: string) {
  return title
    .replace(/\s+/g, " ")
    .replace(/[^\w\s:,.!?'"()-]/g, "")
    .trim()
    .slice(0, 92);
}

function isQualityTopic(item: string) {
  if (item.length < 18 || item.length > 92) return false;
  if (/download|opens in a new tab|rfind|decode|utf-8|src :|raise gl|const |function |=>|[{};]/i.test(item)) {
    return false;
  }
  if (/russia|ransom|war|killed|murder|gop|ipo|lawsuit|hackers|scandal|violence/i.test(item)) {
    return false;
  }
  if ((item.match(/[()"]/g) || []).length > 4) return false;
  if (!/[a-zA-Z]{4,}/.test(item)) return false;
  return /genlayer|validator|contract|consensus|llm|web|ai|dapp|transaction|finality|proof|vote|community|event|identity|privacy|game|prediction|trust|developer|intelligent/i.test(
    item
  );
}

function shuffle<T>(items: T[], seed: string) {
  const copy = [...items];
  let value = Array.from(seed).reduce((total, char) => total + char.charCodeAt(0), 17);
  for (let index = copy.length - 1; index > 0; index -= 1) {
    value = (value * 9301 + 49297) % 233280;
    const swap = value % (index + 1);
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function stripHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function extractHtmlTopics(html: string, source: string): Topic[] {
  const genLayerSource = /genlayer/i.test(source);
  const candidates = [
    ...html.matchAll(/<title[^>]*>([\s\S]*?)<\/title>/gi),
    ...html.matchAll(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["'][^>]*>/gi),
    ...html.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)
  ]
    .map((match) => cleanTopic(stripHtml(match[1] || "")))
    .filter(isQualityTopic);

  const unique = new Map<string, Topic>();
  for (const title of candidates) {
    const key = title.toLowerCase();
    if (!unique.has(key)) {
      unique.set(key, { title, source, kind: genLayerSource ? "genlayer" : "online" });
    }
  }

  return [...unique.values()].slice(0, 10);
}

function extractTopics(text: string, source: string): Topic[] {
  const genLayerSource = /genlayer/i.test(source);
  const candidates = text
    .split(/(?<=[.!?])\s+|\s[|•]\s|(?=[A-Z][A-Za-z ]{8,}:)/)
    .map(cleanTopic)
    .filter(isQualityTopic);

  const unique = new Map<string, Topic>();
  for (const title of candidates) {
    const key = title.toLowerCase();
    if (!unique.has(key)) {
      unique.set(key, { title, source, kind: genLayerSource ? "genlayer" : "online" });
    }
  }

  return [...unique.values()].slice(0, 14);
}

async function fetchTopicsFromUrl(url: string): Promise<Topic[]> {
  const response = await fetch(url, {
    headers: { "user-agent": "LayerPulseArena/1.0" },
    cache: "no-store"
  });
  if (!response.ok) return [];

  const label = new URL(url).hostname.replace(/^www\./, "");
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    const data = await response.json();
    return extractTopics(JSON.stringify(data), label);
  }

  const html = await response.text();
  const htmlTopics = extractHtmlTopics(html, label);
  return htmlTopics.length ? htmlTopics : extractTopics(stripHtml(html), label);
}

async function fetchHackerNewsTopics(): Promise<Topic[]> {
  const response = await fetch("https://hn.algolia.com/api/v1/search_by_date?query=ai%20developer%20tool%20game%20privacy%20community&tags=story&hitsPerPage=30", {
    cache: "no-store"
  });
  if (!response.ok) return [];
  const data = await response.json();
  return (data.hits || [])
    .map((hit: { title?: string; story_title?: string }) => cleanTopic(hit.title || hit.story_title || ""))
    .filter(isQualityTopic)
    .map((title: string) => ({ title, source: "Hacker News", kind: "online" as const }));
}

function sourceUrlsFrom(input?: string[]) {
  const envUrls = (process.env.QUESTION_SOURCE_URLS || "")
    .split(/\r?\n|,/)
    .map((url) => url.trim())
    .filter(Boolean);

  return [...new Set([...(input || []), ...envUrls, ...defaultSourceUrls])]
    .filter((url) => /^https?:\/\//i.test(url))
    .slice(0, 14);
}

async function getOnlineTopics(sourceUrls?: string[]) {
  const settled = await Promise.allSettled([
    ...sourceUrlsFrom(sourceUrls).map((url) => fetchTopicsFromUrl(url)),
    fetchHackerNewsTopics()
  ]);
  const fetched = settled.flatMap((result) => (result.status === "fulfilled" ? result.value : []));
  const unique = new Map<string, Topic>();

  for (const topic of [...fetched, ...genLayerFallbackTopics, ...generalFallbackTopics, ...mindTwisterTopics]) {
    const key = topic.title.toLowerCase();
    if (!unique.has(key)) unique.set(key, topic);
  }

  return [...unique.values()];
}

function optionsFor(index: number) {
  const sets = [
    ["Trust the crowd", "Trust the validators", "Trust the quiet minority", "Trust live evidence", "Trust no one yet"],
    ["Most useful", "Most dangerous", "Most misunderstood", "Most funny", "Most likely to go viral"],
    ["Builders", "Creators", "Gamers", "Researchers", "Everyday users"],
    ["Privacy", "Speed", "Fairness", "Fun", "Clear proof"],
    ["Say yes fast", "Wait for proof", "Ask Discord", "Turn it into a demo", "Reject the premise"],
    ["The brave choice", "The selfish choice", "The clever choice", "The chaotic choice", "The boring correct choice"],
    ["This week", "This month", "This year", "In two years", "Never"]
  ];

  return sets[index % sets.length].map((text, optionIndex) => ({
    id: String.fromCharCode(97 + optionIndex),
    text
  }));
}

function promptFor(topic: Topic, index: number) {
  const genLayerTemplates = [
    `The crowd sees "${topic.title}" in the GenLayer ecosystem. What reaction will most players predict?`,
    `If "${topic.title}" became a GenLayer community vote, what would win consensus?`,
    `A Discord debate starts around "${topic.title}". Which angle will most people choose?`,
    `For a live GenLayer round about "${topic.title}", what outcome would the crowd expect?`,
    `A new Intelligent Contract must make a judgment about "${topic.title}". What should the crowd trust most?`
  ];

  const onlineTemplates = [
    `A strange online trend appears around "${topic.title}". What does the crowd think happens next?`,
    `If the internet had to turn "${topic.title}" into a public vote, what option wins?`,
    `A live event suddenly shifts attention to "${topic.title}". What will most players care about first?`,
    `The group chat is split on "${topic.title}". Which reaction becomes the majority?`
  ];

  const mindTemplates = [
    `Mind twist: imagine ${topic.title}. What answer will most players secretly choose?`,
    `A social experiment begins with ${topic.title}. Which choice becomes the crowd consensus?`,
    `No answer is fully right: with ${topic.title}, what will most people defend anyway?`,
    `A final round asks players to predict ${topic.title}. Which option wins the room?`
  ];

  const templates =
    topic.kind === "genlayer" ? genLayerTemplates : topic.kind === "mind" ? mindTemplates : onlineTemplates;

  return templates[index % templates.length];
}

export async function generateFreshQuestions(sourceUrls?: string[]): Promise<Question[]> {
  const seed = `${Date.now()}:${Math.random()}`;
  const topics = shuffle(await getOnlineTopics(sourceUrls), seed);
  const genLayer = topics.filter((topic) => topic.kind === "genlayer");
  const online = topics.filter((topic) => topic.kind === "online");
  const mind = topics.filter((topic) => topic.kind === "mind");

  const mixedTopics = shuffle(
    [...genLayer.slice(0, 7), ...online.slice(0, 4), ...mind.slice(0, 9), ...topics],
    `${seed}:mix`
  ).slice(0, 20);

  return mixedTopics.map((topic, index) => {
    const difficulty = index < 5 ? "simple" : index < 12 ? "medium" : "hard";

    return {
      id: `q${String(index + 1).padStart(2, "0")}`,
      difficulty,
      prompt: promptFor(topic, index),
      options: optionsFor(index),
      sourceTopic: `${topic.source}: ${topic.title}`
    };
  });
}

export function fallbackQuestions() {
  return QUESTIONS;
}
