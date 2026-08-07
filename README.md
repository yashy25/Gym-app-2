# PeakTogether

A full-stack gym app for training with friends: build and share workout plans, log gym
check-ins, generate AI-powered training plans, track calories, and sync Apple Health
activity.

## Features

- **Email + Google sign-up/login** — JWT access tokens with an httpOnly refresh-token
  cookie; Google Identity Services for one-tap sign-in.
- **Shared workout plans** — create a group with your gym buddies, build a plan together,
  and edit it collaboratively.
- **AI workout generator** — answer questions about your goal, experience, equipment,
  age/weight/height, and injuries; Claude (Anthropic API) returns a structured, personalized
  plan you can save and share.
- **Gym check-in log** — log training days, see your current streak and history.
- **Calorie & macro tracker** — log meals per day, see totals against a daily goal, with
  BMR/TDEE estimates (Mifflin-St Jeor) computed from your profile.
- **Apple Health integration** — since browsers can't read HealthKit directly, workouts are
  synced via an Apple Shortcuts automation (or logged manually) into the same activity log.

## Stack

- **Backend**: Node.js, Express, TypeScript, Prisma ORM, PostgreSQL, Zod validation, JWT auth
- **Frontend**: React, TypeScript, Vite, React Router, Tailwind CSS
- **AI**: Anthropic Claude API for workout generation

## Project structure

```
backend/    Express API (see backend/README-equivalent below for env vars)
frontend/   React SPA
docker-compose.yml   Local PostgreSQL for development
```

## Getting started

### 1. Database

```bash
docker compose up -d       # starts PostgreSQL on localhost:5432
```

### 2. Backend

```bash
cd backend
cp .env.example .env       # fill in ANTHROPIC_API_KEY and GOOGLE_CLIENT_ID
npm install
npm run prisma:migrate     # creates tables
npm run seed                # optional: creates alice@example.com / bob@example.com (password123)
npm run dev                 # http://localhost:4000
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env       # optionally set VITE_GOOGLE_CLIENT_ID
npm install
npm run dev                 # http://localhost:5173
```

The Vite dev server proxies `/api` requests to `http://localhost:4000`, so the frontend
and backend can be run side by side with no CORS configuration needed locally.

## Configuration

### Google Sign-In

1. Create an OAuth 2.0 Client ID (Web application) at the
   [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
2. Add `http://localhost:5173` to Authorized JavaScript origins.
3. Set `GOOGLE_CLIENT_ID` in `backend/.env` and `VITE_GOOGLE_CLIENT_ID` in `frontend/.env`
   to the same client ID.

### AI workout generation

Set `ANTHROPIC_API_KEY` in `backend/.env`. Get a key from the
[Anthropic Console](https://console.anthropic.com/).

### Apple Health

HealthKit can only be read by native iOS/watchOS apps — a browser cannot access it
directly. The in-app "Apple Health" page explains how to wire up an Apple Shortcuts
automation that POSTs workout data (calories burned, duration, type) to
`POST /api/health-sync/apple-health/sync` after each workout. Manual entry is also
supported for anyone who'd rather not set up the automation.

## Scripts

| Location | Command | Description |
| --- | --- | --- |
| backend | `npm run dev` | Start the API with hot reload |
| backend | `npm run build` | Type-check and compile to `dist/` |
| backend | `npm run prisma:migrate` | Apply Prisma migrations locally |
| backend | `npm run seed` | Seed demo users/group/plan |
| frontend | `npm run dev` | Start the Vite dev server |
| frontend | `npm run build` | Type-check and build for production |

## Data model

See `backend/prisma/schema.prisma` for the full model: `User`, `WorkoutGroup` /
`GroupMember` / `GroupInvite`, `WorkoutPlan` / `WorkoutPlanDay` / `WorkoutPlanExercise`,
`GymCheckIn`, `FoodEntry`, `HealthSyncEntry`, and `AiQuestionnaire`.
