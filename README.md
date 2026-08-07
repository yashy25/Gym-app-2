# PeakForm — Train Together

A full-stack gym app for people who train together: build and share workout plans with a group,
log every gym visit, generate a personalized workout with AI, track calories, and sync calories
burned from Apple Health.

## Features

- **Accounts** — email/password signup & login, or "Continue with Google" (Google Identity
  Services), JWT-based sessions.
- **Groups** — create a gym crew, invite others with a short code, build workout plans together.
- **Workout plans** — create plans manually (days → exercises with sets/reps/rest), or generate
  one with AI.
- **AI workout generator** — a guided questionnaire (goals, age, weight, experience, equipment,
  days/week) sends a structured request to Claude (`claude-opus-5`) and returns a ready-to-save
  plan.
- **Workout logging** — one-click check-ins to log gym visits, with a running streak and history.
- **Calorie tracker** — log food entries per meal, see a daily target computed from your profile
  (Mifflin-St Jeor BMR × activity multiplier, adjusted for your goal) versus what you've eaten.
- **Apple Health integration** — Apple only exposes HealthKit to native iOS apps, not browsers, so
  the app supports two paths: (1) manual logging of workouts/calories burned, and (2) a per-user
  webhook URL compatible with the free "Health Auto Export" iOS app, so Apple Watch/iPhone workout
  calories sync automatically without you needing to build a native app.

## Stack

- **Backend:** Node.js, Express, TypeScript, PostgreSQL, Prisma ORM, JWT auth, bcrypt, Zod
  validation, `@anthropic-ai/sdk` for the AI generator, `google-auth-library` for Google sign-in.
- **Frontend:** React 18, TypeScript, Vite, React Router, Tailwind CSS, Axios.

## Project layout

```
backend/     Express API (src/routes, src/services, src/middleware, prisma/schema.prisma)
frontend/    React + Vite SPA (src/pages, src/components, src/context, src/api)
docker-compose.yml   Local PostgreSQL for development
```

## Getting started

### 1. Database

```bash
docker compose up -d
```

This starts PostgreSQL on `localhost:5432` (user/db `gymapp` / `gymapp`).

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set JWT_SECRET, and optionally GOOGLE_CLIENT_ID / ANTHROPIC_API_KEY
npm install
npm run prisma:migrate   # creates tables
npm run dev              # http://localhost:4000
```

Environment variables (see `backend/.env.example`):

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `JWT_SECRET` | yes | Signs session tokens — use a long random string |
| `GOOGLE_CLIENT_ID` | for Google sign-in | OAuth 2.0 Web client ID from Google Cloud Console |
| `ANTHROPIC_API_KEY` | for AI generator | Claude API key from console.anthropic.com |
| `CLIENT_URL` | yes | Frontend origin, for CORS (defaults to `http://localhost:5173`) |

### 3. Frontend

```bash
cd frontend
cp .env.example .env
# Edit .env: set VITE_GOOGLE_CLIENT_ID (must match the backend's GOOGLE_CLIENT_ID)
npm install
npm run dev               # http://localhost:5173
```

The dev server proxies `/api/*` to `http://localhost:4000`.

### 4. Sign up and go

Visit `http://localhost:5173`, create an account (or continue with Google if configured), fill in
your profile under **Profile** to unlock your personalized calorie target, and try the **AI
Generator** to build your first plan.

## Setting up Google Sign-In

1. Go to the [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials).
2. Create an OAuth 2.0 Client ID of type **Web application**.
3. Add `http://localhost:5173` under **Authorized JavaScript origins**.
4. Copy the client ID into both `backend/.env` (`GOOGLE_CLIENT_ID`) and
   `frontend/.env` (`VITE_GOOGLE_CLIENT_ID`).

Without this configured, the Google button on the login/signup pages is disabled but email/password
sign-up still works fully.

## Setting up the AI workout generator

1. Create an API key at [console.anthropic.com](https://console.anthropic.com/).
2. Set `ANTHROPIC_API_KEY` in `backend/.env`.

The generator calls the Messages API with a JSON schema (`output_config.format`) so Claude's
response is always valid, structured workout data — no manual parsing or retries needed.

## Apple Health integration, explained

Apple does not allow web apps to read HealthKit data directly — that access is restricted to
native iOS/watchOS apps. Two ways to get your Apple Health data into PeakForm:

1. **Manual logging** — add a workout's calories burned by hand on the **Apple Health** page.
2. **Automatic sync via Health Auto Export** — install the free
   [Health Auto Export](https://apps.apple.com/app/health-auto-export/id1115567069) app on your
   iPhone, copy your personal webhook URL from the Apple Health page in PeakForm, and configure
   Health Auto Export to POST your workouts to that URL. New Apple Watch/iPhone workouts (with
   calories burned) will then appear automatically.

## API overview

All endpoints are under `/api` and (except auth + the Apple Health webhook) require
`Authorization: Bearer <token>`.

| Area | Endpoints |
| --- | --- |
| Auth | `POST /auth/signup`, `POST /auth/login`, `POST /auth/google`, `GET /auth/me` |
| Users | `PATCH /users/me`, `GET /users/me/stats` |
| Groups | `GET/POST /groups`, `POST /groups/join`, `GET /groups/:id`, `DELETE /groups/:id/leave` |
| Workout plans | `GET/POST /workout-plans`, `GET/DELETE /workout-plans/:id`, `POST /workout-plans/ai-generate` |
| Workout logs | `GET/POST /workout-logs`, `DELETE /workout-logs/:id` |
| Calories | `GET/POST /calories`, `DELETE /calories/:id` |
| Apple Health | `GET /health`, `POST /health/manual`, `DELETE /health/:id`, `POST /health/apple/webhook/:userId` |

## Notes on production readiness

- Set a strong, unique `JWT_SECRET` and serve the app over HTTPS.
- Point `DATABASE_URL` at a managed PostgreSQL instance and run `npm run prisma:deploy` to apply
  migrations.
- Build both apps for production with `npm run build` in each workspace; serve `frontend/dist`
  from a static host or CDN, and run `backend/dist/index.js` behind a process manager.
- The Apple Health webhook is authenticated only by its unguessable per-user URL — treat it like a
  secret and don't share it.
