# LayerPulse Arena

LayerPulse Arena is a beginner-friendly GenLayer-powered crowd consensus game.

Players do not answer factual questions. They predict which option the crowd will choose. The live game stays fast in the web app, while the finalized result is proven through GenLayer by storing hashes for the final counts, winning options, and leaderboard.

## Why This Name

**LayerPulse Arena** means "the pulse of the crowd, verified on GenLayer." It fits the product better than calling it only an on-chain voting app, because the scalable version uses GenLayer for verifiable final outcomes while the web app handles live gameplay.

## Folder Structure

```text
layerpulse-arena/
  contracts/
    layerpulse_arena.py          # GenLayer Intelligent Contract
  deploy/
    001_deploy_layerpulse.ts     # Optional GenLayer deploy script
  src/
    app/
      api/                       # Backend API routes
      globals.css                # Professional UI styling
      layout.tsx
      page.tsx                   # Player UI + admin panel
    lib/
      crypto.ts                  # Hash helpers
      genlayer.ts                # GenLayer final proof submitter
      questions.ts               # 20 consensus questions
      store.ts                   # Starter JSON data store
      types.ts
  .env.example
  package.json
  README.md
```

## What Is Included

- Player login with Discord username and session access code.
- Exactly 20 questions and 5 options per question.
- Fresh online-seeded question generation when admin creates a new round.
- Admin source URL box for GenLayer docs, blog, event pages, and public announcement links.
- Randomized question order per player.
- Randomized answer option order per player.
- Fresh question generation for every new admin-created round.
- Question sources can include GenLayer docs, GenLayer blog, public social links, event pages, or any public URL pasted in the admin panel.
- Locked answers after submission.
- Admin session creator.
- Admin start, pause, close, and finalize controls.
- Public top leaderboard.
- CSV leaderboard export.
- Final proof hashes.
- Fresh online-seeded questions every time the admin creates a new round.
- Optional GenLayer transaction submission.
- GenLayer Intelligent Contract written in Python.

## Step 1: Install Requirements

Install:

- Node.js 18 or newer
- npm
- Python 3.12 or newer if you want to lint/test the GenLayer contract locally
- GenLayer CLI when you are ready to deploy the contract

For the fastest first test, you only need Node.js and npm.

## Step 2: Create Your Environment File

Copy `.env.example` to `.env.local`.

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Then edit `.env.local`:

```env
ADMIN_TOKEN=choose-a-private-admin-password
SESSION_ACCESS_CODE=GENPULSE
GENLAYER_CONTRACT_ADDRESS=
GENLAYER_NETWORK=simulator
QUESTION_SOURCE_URLS=https://docs.genlayer.com/developers,https://blog.genlayer.com
```

For your first run, leave `GENLAYER_CONTRACT_ADDRESS` empty. The app will still work and will save proof hashes locally.

## Fresh Questions Each Round

Every time the admin clicks **Create fresh mixed round**, the backend creates a new 20-question set.

The question engine mixes:

- GenLayer docs and blog topics.
- Public URLs pasted into the admin panel, such as GenLayer event pages or public social links.
- Current online technology topics.
- Built-in mind-twister social prediction prompts.

This keeps the game from becoming familiar. Players still answer prediction-style questions, not factual questions with one correct answer.

Private Discord channels cannot be fetched by this starter unless you later add a Discord bot/token. For now, use public Discord invite/event pages, public announcement pages, or paste exported announcement URLs into the admin source box.

## Fresh Questions After Each Round

The questions are no longer fixed only to the starter list.

When the admin clicks **Create fresh online round**, the backend fetches topics from:

- GenLayer developer docs
- GenLayer blog
- Any extra source URLs pasted into the admin page
- A live tech-news fallback
- Local fallback topics if a site blocks fetching

Then it creates a new 20-question set and stores a new `questionSetHash`.

Good URLs to paste into the admin source box:

```text
https://docs.genlayer.com/developers
https://docs.genlayer.com/developers/intelligent-contracts/features/calling-llms
https://docs.genlayer.com/developers/intelligent-contracts/features/web-access
https://blog.genlayer.com
```

For Twitter/X and Discord:

- Public Twitter/X pages often block server fetching. Use an official API, RSS bridge, or paste a public article/thread URL that can be fetched.
- Discord usually requires bot/API access. For a beginner setup, copy important Discord announcements into a public Notion, GitHub gist, blog post, or JSON endpoint, then paste that URL into the admin source box.

This keeps the game easy to deploy while still letting each round feel fresh.

## Step 3: Install Packages

```bash
npm install
```

## Step 4: Run The Game Locally

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Step 5: Test As Admin

Scroll to **Admin control**.

Use the same admin token from `.env.local`.

Recommended first settings:

```text
Session name: LayerPulse Arena
Round number: 1
Access code: GENPULSE
```

Click:

1. Create session
2. Start
3. Join as a player
4. Answer all 20 questions
5. Finalize proof
6. Export CSV

Each time you click **Create fresh round**, the server fetches current online topics and builds a new 20-question set. The app hashes that exact set as `questionSetHash`, so the final GenLayer proof can be tied to the questions used in that round.

## Step 6: Deploy The GenLayer Contract

The contract is here:

```text
contracts/layerpulse_arena.py
```

Beginner path:

1. Open GenLayer Studio.
2. Add `contracts/layerpulse_arena.py`.
3. Deploy it with:
   - `session_name`: `LayerPulse Arena`
   - `round_number`: `1`
   - `question_set_hash`: the hash shown in the app/session API
4. Copy the deployed contract address.
5. Paste it into `.env.local`:

```env
GENLAYER_CONTRACT_ADDRESS=0xYourContractAddress
GENLAYER_NETWORK=simulator
```

In this starter, `simulator` maps to the local GenLayer chain configuration exposed by `genlayer-js`. You can also use `localnet`, `studionet`, or `testnetAsimov` depending on your GenLayer setup.

Advanced CLI path:

```bash
genlayer deploy --contract contracts/layerpulse_arena.py --args "LayerPulse Arena" 1 "replace-with-question-set-hash"
```

GenLayer also supports deploy scripts in the `deploy/` folder. This project includes `deploy/001_deploy_layerpulse.ts` as a starter.

## Step 7: Finalize Results On GenLayer

When `GENLAYER_CONTRACT_ADDRESS` is set, the admin **Finalize proof** button calls:

```text
finalize_results(final_counts_hash, winning_options_hash, leaderboard_hash, finalized_at)
```

The contract stores:

- Admin address
- Session name
- Round number
- Question set hash
- Final counts hash
- Winning options hash
- Leaderboard hash
- Finalized status
- Finalization timestamp

This is the scalable pattern: the app handles many live votes, then GenLayer stores the verifiable final result.

## Step 8: Deploy The Web App

Simple beginner deployment options:

- Railway
- Render
- Fly.io
- A VPS

Use these commands:

```bash
npm install
npm run build
npm run start
```

Important: this starter uses a JSON file in `data/session.json`. That is easy for beginners and fine for demos. For a real 1000+ player event, replace `src/lib/store.ts` with Postgres, Supabase, Neon, or another database.

## Recommended Upgrade Before A Real Event

Before using this for a large public event:

- Add Discord OAuth.
- Replace JSON storage with Postgres.
- Add IP/device rate limiting.
- Add admin login instead of a shared token.
- Add Redis if you expect very fast bursts of answers.
- Run a small private test with 20 to 50 people.
- Run a load test before a 1000+ player event.

## Submission Format For Your Team

Send:

```text
Project name: LayerPulse Arena
Live link:
Session name:
Round number:
Total players:
Completed submissions:
Top 10 winners:
CSV leaderboard export:
GenLayer contract address:
GenLayer transaction hash:
Final counts hash:
Winning options hash:
Leaderboard hash:
Scoring: 1 point when a player chose any option tied for most popular per question.
```

## GenLayer Docs Used

- Intelligent Contracts introduction: https://docs.genlayer.com/developers/intelligent-contracts/introduction
- Development setup: https://docs.genlayer.com/developers/intelligent-contracts/tooling-setup
- Storage types: https://docs.genlayer.com/developers/intelligent-contracts/types/collections
- GenLayerJS SDK: https://docs.genlayer.com/developers/decentralized-applications/genlayer-js
- Writing data: https://docs.genlayer.com/developers/decentralized-applications/writing-data
- Deploying contracts: https://docs.genlayer.com/developers/intelligent-contracts/deploying
