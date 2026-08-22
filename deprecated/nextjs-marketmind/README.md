# MarketMind (deprecated)

> **Deprecated.** This Next.js MarketMind app is no longer the live product.
> The live app is TAPE at the repository root (`src/` + Capacitor `www/` + `ios/`).

Educational investing game — Duolingo-style daily practice for market intuition.

> **Not a trading app. Not financial advice.** Historical simulation for learning only.

## Stack

- **Frontend:** Next.js (App Router) + React + TypeScript
- **Styling:** Tailwind CSS v4
- **Motion:** Framer Motion
- **Charts:** Recharts
- **State:** Zustand (persisted locally for MVP)
- **AI Coach:** Template coaching + optional OpenAI via `POST /api/coach`

## MVP features

1. Duolingo-style onboarding (time / experience / goals)
2. Daily Training habit loop
3. Endless Market practice
4. Historical Events (boss battles)
5. Research system (reward tradeoff)
6. Prediction + confidence + swipe gestures
7. AI coaching after each result
8. XP, coins, streaks, ranks, skills, achievements

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Optional OpenAI coaching

Create `.env.local`:

```
OPENAI_API_KEY=sk-...
```

The game works without a key using built-in educational explanations.

## Scaling next

- Wire Prisma + PostgreSQL 17 (see `src/lib/schema.prisma.ts`)
- Add email / OAuth auth
- Persist predictions server-side
- Expand historical scenario catalog

## Scripts

| Command       | Description        |
|---------------|--------------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Start production   |
| `npm run lint`  | ESLint             |
