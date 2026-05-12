import type { Question } from "./types";

export const QUESTIONS: Question[] = [
  {
    id: "q01",
    difficulty: "simple",
    prompt: "A new GenLayer validator joins your game night. What does the crowd trust them to judge first?",
    options: [
      { id: "a", text: "Whether pineapple belongs on pizza" },
      { id: "b", text: "Which meme has the strongest proof" },
      { id: "c", text: "The best snack for a late deploy" },
      { id: "d", text: "Who gets the last charger" },
      { id: "e", text: "The cleanest team name" }
    ]
  },
  {
    id: "q02",
    difficulty: "simple",
    prompt: "If the internet had to pick one button to press forever, what would win?",
    options: [
      { id: "a", text: "Refresh" },
      { id: "b", text: "Like" },
      { id: "c", text: "Skip ad" },
      { id: "d", text: "Undo" },
      { id: "e", text: "Generate" }
    ]
  },
  {
    id: "q03",
    difficulty: "simple",
    prompt: "Which object would most people bring to a blockchain survival island?",
    options: [
      { id: "a", text: "Solar charger" },
      { id: "b", text: "Hardware wallet" },
      { id: "c", text: "Water filter" },
      { id: "d", text: "Satellite phone" },
      { id: "e", text: "Notebook" }
    ]
  },
  {
    id: "q04",
    difficulty: "simple",
    prompt: "The crowd must rename Mondays. What name gets the most votes?",
    options: [
      { id: "a", text: "Loading Day" },
      { id: "b", text: "Coffee Round" },
      { id: "c", text: "Soft Launch" },
      { id: "d", text: "Reset Day" },
      { id: "e", text: "Consensus Check" }
    ]
  },
  {
    id: "q05",
    difficulty: "simple",
    prompt: "What would most players choose as the official sound of a finalized result?",
    options: [
      { id: "a", text: "Clean bell" },
      { id: "b", text: "Crowd cheer" },
      { id: "c", text: "Cash register" },
      { id: "d", text: "Arcade win tone" },
      { id: "e", text: "Calm chime" }
    ]
  },
  {
    id: "q06",
    difficulty: "medium",
    prompt: "A DAO can fund only one public good this month. What does the crowd predict wins?",
    options: [
      { id: "a", text: "Open-source security audits" },
      { id: "b", text: "Local climate projects" },
      { id: "c", text: "Builder education grants" },
      { id: "d", text: "Mental health tools" },
      { id: "e", text: "Public data dashboards" }
    ]
  },
  {
    id: "q07",
    difficulty: "medium",
    prompt: "An AI assistant gets one social rule before entering group chat. Which rule do most people pick?",
    options: [
      { id: "a", text: "Do not spoil jokes" },
      { id: "b", text: "Ask before summarizing drama" },
      { id: "c", text: "Never fake certainty" },
      { id: "d", text: "Keep messages short" },
      { id: "e", text: "Credit the original poster" }
    ]
  },
  {
    id: "q08",
    difficulty: "medium",
    prompt: "Which feature would make a community game feel most fair to a big crowd?",
    options: [
      { id: "a", text: "Visible final proof" },
      { id: "b", text: "Anonymous entries" },
      { id: "c", text: "Randomized options" },
      { id: "d", text: "Fast dispute window" },
      { id: "e", text: "Public rule history" }
    ]
  },
  {
    id: "q09",
    difficulty: "medium",
    prompt: "A prediction game asks: what will future people find strangest about 2026?",
    options: [
      { id: "a", text: "Password resets" },
      { id: "b", text: "Manual screenshots" },
      { id: "c", text: "Algorithmic feeds" },
      { id: "d", text: "Typing long emails" },
      { id: "e", text: "Charging every device" }
    ]
  },
  {
    id: "q10",
    difficulty: "medium",
    prompt: "The crowd must choose one quality for trustworthy AI. What wins?",
    options: [
      { id: "a", text: "Transparent reasoning" },
      { id: "b", text: "Strong privacy" },
      { id: "c", text: "Low cost" },
      { id: "d", text: "Human review" },
      { id: "e", text: "Fast answers" }
    ]
  },
  {
    id: "q11",
    difficulty: "medium",
    prompt: "If GenLayer verified one real-world claim for everyone each day, what would most players request?",
    options: [
      { id: "a", text: "News accuracy" },
      { id: "b", text: "Product reviews" },
      { id: "c", text: "Public promises" },
      { id: "d", text: "Travel prices" },
      { id: "e", text: "Research summaries" }
    ]
  },
  {
    id: "q12",
    difficulty: "medium",
    prompt: "Your team can automate one boring life task. What does the crowd think wins?",
    options: [
      { id: "a", text: "Scheduling meetings" },
      { id: "b", text: "Filing receipts" },
      { id: "c", text: "Cleaning inboxes" },
      { id: "d", text: "Meal planning" },
      { id: "e", text: "Renewing paperwork" }
    ]
  },
  {
    id: "q13",
    difficulty: "hard",
    prompt: "A city lets citizens vote on one AI-governed policy experiment. Which one gets crowd consensus?",
    options: [
      { id: "a", text: "Traffic light optimization" },
      { id: "b", text: "Waste pickup routing" },
      { id: "c", text: "Public budget explanations" },
      { id: "d", text: "Permit application review" },
      { id: "e", text: "Emergency resource matching" }
    ]
  },
  {
    id: "q14",
    difficulty: "hard",
    prompt: "A contract can use LLM judgment once per round. What should it judge?",
    options: [
      { id: "a", text: "Question quality" },
      { id: "b", text: "Cheating patterns" },
      { id: "c", text: "Tie fairness" },
      { id: "d", text: "Rule clarity" },
      { id: "e", text: "Result explanation" }
    ]
  },
  {
    id: "q15",
    difficulty: "hard",
    prompt: "Which principle would most people sacrifice last in a mass prediction game?",
    options: [
      { id: "a", text: "Fair ranking" },
      { id: "b", text: "Player privacy" },
      { id: "c", text: "Transparent results" },
      { id: "d", text: "Low entry friction" },
      { id: "e", text: "Fast gameplay" }
    ]
  },
  {
    id: "q16",
    difficulty: "hard",
    prompt: "A community has to resolve a messy online disagreement. What tool does the crowd trust most?",
    options: [
      { id: "a", text: "Public timeline" },
      { id: "b", text: "Neutral moderator" },
      { id: "c", text: "Anonymous vote" },
      { id: "d", text: "Evidence checklist" },
      { id: "e", text: "Cooling-off period" }
    ]
  },
  {
    id: "q17",
    difficulty: "hard",
    prompt: "If every online claim had a confidence label, which label would people use most honestly?",
    options: [
      { id: "a", text: "Verified" },
      { id: "b", text: "Likely" },
      { id: "c", text: "Unclear" },
      { id: "d", text: "Opinion" },
      { id: "e", text: "Needs context" }
    ]
  },
  {
    id: "q18",
    difficulty: "hard",
    prompt: "A final leaderboard is disputed. What proof makes most players accept it?",
    options: [
      { id: "a", text: "Vote count hash" },
      { id: "b", text: "Transaction receipt" },
      { id: "c", text: "CSV export" },
      { id: "d", text: "Public audit page" },
      { id: "e", text: "Admin explanation" }
    ]
  },
  {
    id: "q19",
    difficulty: "hard",
    prompt: "A future social network rewards one behavior. Which behavior does the crowd predict wins?",
    options: [
      { id: "a", text: "Changing your mind" },
      { id: "b", text: "Citing sources" },
      { id: "c", text: "Being funny" },
      { id: "d", text: "Helping newcomers" },
      { id: "e", text: "Staying calm" }
    ]
  },
  {
    id: "q20",
    difficulty: "hard",
    prompt: "The crowd must pick the most valuable reason to build on GenLayer. What wins?",
    options: [
      { id: "a", text: "Verifiable AI outcomes" },
      { id: "b", text: "Python contracts" },
      { id: "c", text: "Validator consensus" },
      { id: "d", text: "Web-aware logic" },
      { id: "e", text: "Better user trust" }
    ]
  }
];
