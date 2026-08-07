# Summit — Train Together

A full-stack gym app: build workout plans with your training partners, log every gym
session, track calories, get an AI-generated training program, and connect Apple Health.

## Stack

- **Backend**: Node.js, Express, TypeScript, Prisma (SQLite by default, swappable to Postgres), JWT auth
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, React Router

## Features

- **Email/password auth**, plus **Google Sign-In** and **Sign in with Apple** buttons
- **Collaborative workout plans** — create a plan, share it with a friend or a group, and edit it together
- **Friends & groups** — send friend requests, form gym-buddy groups with invite codes
- **Gym check-ins** — log the days you train, track current/longest streaks, 90-day heatmap
- **AI Coach** — answer a short questionnaire (goal, age, weight, experience, equipment, days/week)
  and get a personalized plan. Uses the Anthropic API when `ANTHROPIC_API_KEY` is set; otherwise
  falls back to a built-in rule-based training algorithm so the feature always works
- **Calorie tracker** — log meals/macros, auto-calculated BMR/TDEE and daily calorie target from your profile
- **Apple Health sync** — a per-user webhook token + `POST /api/health-sync/sync` endpoint that
  export tools like "Health Auto Export" (or an iOS Shortcut) can push active calories, workouts,
  and steps to. True native HealthKit access requires an iOS app; this is the standard way a web
  backend integrates with Apple Health without one. Manual entry is also supported.

## Getting started

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run prisma:migrate   # creates the local SQLite database
npm run dev               # http://localhost:4000
```

Key environment variables (`backend/.env`):

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | SQLite by default (`file:./dev.db`); use a Postgres URL in production |
| `JWT_SECRET` | Secret used to sign auth tokens |
| `GOOGLE_CLIENT_ID` | OAuth 2.0 Client ID from [Google Cloud Console](https://console.cloud.google.com/apis/credentials) |
| `APPLE_CLIENT_ID` | Services ID from [Apple Developer](https://developer.apple.com/account/resources/identifiers/list/serviceId) |
| `ANTHROPIC_API_KEY` | Optional — enables LLM-generated workout plans |
| `HEALTH_SYNC_GLOBAL_SECRET` | Not required per-user (each user has their own sync token), reserved for future use |

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev   # http://localhost:5173
```

Key environment variables (`frontend/.env`):

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend base URL, e.g. `http://localhost:4000/api` |
| `VITE_GOOGLE_CLIENT_ID` | Same Google OAuth Client ID as the backend |
| `VITE_APPLE_CLIENT_ID` | Same Apple Services ID as the backend |
| `VITE_APPLE_REDIRECT_URI` | Registered redirect URI for Sign in with Apple |

Without the Google/Apple client IDs configured, those buttons render disabled — email/password
auth always works out of the box.

## Connecting Apple Health

1. In the app, go to **Settings → Connect Apple Health** to see your personal sync token.
2. In an export tool (e.g. the "Health Auto Export" iOS app) or an iOS Shortcut, configure a
   webhook to `POST {API_URL}/health-sync/sync` with header `X-Health-Sync-Token: <your token>`
   and a JSON body: `{ "entries": [{ "date": "...", "activeCalories": 420, "workoutType": "Run", "durationMinutes": 32 }] }`.
3. Synced active calories automatically factor into the calorie tracker's "burned" total.

## Project structure

```
backend/   Express API, Prisma schema, business logic
frontend/  React app (Vite)
```
