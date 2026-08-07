# PeakForm — Gym Workout Planning & Tracking App

A full-stack app for people who train together: build and share workout plans with your gym crew, log every
session, get an AI-built training plan tailored to your goals, track calories, and sync calories burned from Apple
Health.

## Features

- **Accounts** — email/password signup & login, plus **Sign in with Google** and **Sign in with Apple** buttons.
- **Collaborative workout plans** — create multi-day training splits, add exercises from a built-in library, and
  share a plan with a friend (view or edit access) or with a whole gym crew (group).
- **Gym crews** — create a group, invite people with a short code, see who's checked in recently.
- **Gym visit logging** — one-tap check-ins, current streak, 30-day activity calendar, history.
- **AI workout generator** — answer a short questionnaire (goal, age, weight, height, experience, days/week,
  equipment, injuries) and get a personalized plan. Uses Claude (Anthropic API) when `ANTHROPIC_API_KEY` is
  configured, and otherwise falls back to a built-in, training-science rule engine — so it works out of the box.
- **Calorie tracker** — log meals with a quick-add food database or custom entries, see daily macro totals, and
  get a calorie goal calculated from your stats (Mifflin-St Jeor).
- **Apple Health integration** — HealthKit data lives on-device and Apple only exposes it to native apps/Shortcuts,
  not web servers. PeakForm issues a personal sync API key and exposes a `/api/health/sync` endpoint designed to be
  called from an iOS Shortcuts automation that reads Active Energy from Health after a workout.

## Architecture

```
backend/    Express + TypeScript + Prisma (PostgreSQL) REST API
frontend/   React + TypeScript + Vite + Tailwind CSS SPA
```

- **Auth**: JWT access + refresh tokens. Google Sign-In verifies the Google ID token server-side
  (`google-auth-library`). Sign in with Apple verifies the Apple identity token against Apple's published JWKS.
- **Database**: PostgreSQL via Prisma. See `backend/prisma/schema.prisma` for the full data model (users, groups,
  workout plans/days/exercises, plan collaborators, check-ins, nutrition entries, Apple Health syncs, AI intake
  history).
- **AI generator**: `backend/src/services/aiWorkout.service.ts` — calls Claude with the user's intake and the
  app's exercise library (so the model can only prescribe real, available exercises), validates the response with
  Zod, and falls back to a deterministic split/scheme generator if no API key is set or the AI call fails.

## Getting started

### 1. Start PostgreSQL

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env      # fill in secrets as needed (see below)
npm install
npx prisma migrate dev --name init
npm run seed               # loads the exercise library
npm run dev                 # http://localhost:4000
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

## Configuring optional integrations

Everything works with zero extra config except the buttons/features below, which gracefully disable themselves
until configured:

| Feature | Env vars | Where to get credentials |
|---|---|---|
| Google Sign-In | `GOOGLE_CLIENT_ID` (backend), `VITE_GOOGLE_CLIENT_ID` (frontend) | [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials) |
| Sign in with Apple | `APPLE_CLIENT_ID` (backend + frontend) | [Apple Developer → Identifiers → Services IDs](https://developer.apple.com/account/resources/identifiers/list/serviceId) |
| AI workout generator (Claude) | `ANTHROPIC_API_KEY` (backend) | [console.anthropic.com](https://console.anthropic.com) — without this, a rule-based generator is used instead |

### Apple Health

1. In the app, go to **Integrations → Apple Health** and click **Generate sync key**.
2. On your iPhone, create a Shortcuts automation triggered by a new Health workout.
3. Add "Get Health Sample" (Active Energy) and "Get Contents of URL" actions that `POST` to
   `{API_URL}/health/sync` with header `X-API-Key: <your key>` and a JSON body like:
   ```json
   { "entries": [{ "date": "2026-08-07", "activeCalories": 420, "workoutType": "Strength Training", "durationMinutes": 52 }] }
   ```

## Project structure

```
backend/
  prisma/schema.prisma       Data model
  prisma/seed.ts              Exercise library seed data
  src/routes/                 Express routers per resource
  src/controllers/             Request handlers (validation + Prisma calls)
  src/services/                 Business logic (auth tokens, OAuth verification, AI generation)
  src/middleware/                JWT/API-key auth, error handling
frontend/
  src/pages/                    One component per route (Dashboard, WorkoutPlans, AIGenerator, GymLog, ...)
  src/api/                       Typed fetch wrappers per resource
  src/context/AuthContext.tsx    Auth state + token refresh
  src/components/                Layout, protected routes, Google/Apple sign-in buttons
```

## Scripts

Backend (`backend/package.json`): `dev`, `build`, `start`, `prisma:migrate`, `seed`, `test`.
Frontend (`frontend/package.json`): `dev`, `build`, `preview`.
