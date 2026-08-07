# PeakForm

A full-stack app for training with your gym buddies: build and share workout plans, log gym visits, get an AI-generated program tailored to your goals, track calories, and sync activity from Apple Health.

## Features

- **Accounts** — email/password signup or Google Sign-In, JWT-based sessions.
- **Collaborative workout plans** — create multi-day plans, share them with an individual by email, or with a "gym buddies" group so everyone trains from the same program.
- **Gym groups** — create a group, invite friends with a short invite code, and see everyone's shared plans.
- **Gym log** — one-tap daily check-ins on a calendar view, plus detailed workout logs (exercises, sets, reps, weight, duration) that can be logged straight from a plan.
- **AI Coach** — answer a short questionnaire (goal, experience, age, weight, height, days/week, equipment, injuries) and get a personalized multi-day workout plan, generated with Claude. Falls back to a solid rule-based plan generator if no API key is configured, so the feature always works.
- **Calorie tracker** — log meals with calories/protein/carbs/fat against daily goals, see progress bars and net calories (intake minus Apple Health calories burned).
- **Apple Health integration** — since browsers can't read HealthKit directly (only native iOS apps can), PeakForm exposes a connect/sync API designed to be fed by a Shortcuts automation or a thin companion app; synced calories burned, active minutes, and steps show up on the dashboard and calorie tracker.

## Stack

- **Backend**: Node.js, Express, TypeScript, PostgreSQL, Prisma ORM, JWT auth, Google OAuth verification, Anthropic Claude API for AI plan generation.
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Recharts.

## Project structure

```
backend/    Express API (see backend/src)
frontend/   React SPA (see frontend/src)
docker-compose.yml   Local PostgreSQL for development
```

## Getting started

### 1. Database

Start a local PostgreSQL instance:

```bash
docker compose up -d
```

(Or point `DATABASE_URL` at any Postgres instance you already have.)

### 2. Backend

```bash
cd backend
cp .env.example .env   # fill in JWT_SECRET, GOOGLE_CLIENT_ID, ANTHROPIC_API_KEY
npm install
npm run prisma:migrate   # creates tables
npm run seed              # optional demo data (alice@example.com / bob@example.com, password: Password123)
npm run dev                # http://localhost:4000
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env   # fill in VITE_GOOGLE_CLIENT_ID if using Google Sign-In
npm install
npm run dev             # http://localhost:5173
```

The Vite dev server proxies `/api` to `http://localhost:4000` by default.

## Environment variables

**backend/.env**

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used to sign session tokens |
| `GOOGLE_CLIENT_ID` | OAuth client ID from Google Cloud Console, used to verify Google Sign-In tokens |
| `ANTHROPIC_API_KEY` | Claude API key for the AI Coach; omit to use the built-in rule-based fallback |
| `CLIENT_URL` | Frontend origin, used for CORS |

**frontend/.env**

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Backend API base URL |
| `VITE_GOOGLE_CLIENT_ID` | Same Google OAuth client ID as the backend, used to render the Google Sign-In button |

## Notes on Apple Health

Apple only exposes HealthKit data to native iOS apps — a website cannot read it directly. PeakForm's `/api/apple-health` endpoints are built to receive daily totals (calories burned, active minutes, steps) pushed from a Shortcuts automation or a small native companion app, which is the standard way web apps integrate with HealthKit. The in-app "Connect Apple Health" flow and manual/automation-fed sync form are available today; a full native HealthKit bridge is future work if a companion iOS app is added.
