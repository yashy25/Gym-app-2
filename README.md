# GymBuddy

A full-stack app for training with your gym crew: build and share workout plans, log every
session, get an AI-generated program tailored to you, track calories, and sync calories burned
from Apple Health.

## Features

- **Accounts** — email/password signup & login (JWT), plus a "Continue with Google" button that
  works once you add OAuth credentials. A "Continue with Apple" button is also in the UI as a
  placeholder (see [Apple Sign-In](#apple-sign-in--apple-health) below for why it can't be fully
  wired up without a paid Apple Developer account).
- **Shared workout plans** — create a plan manually or with AI, then share it with individual
  friends or an entire "crew" (group). Crew members can all see and use the same plan.
- **Gym log** — check in every time you train, see your current streak, and view your crew's
  recent activity feed.
- **AI workout generator** — answer questions about your goals, age, weight, height, experience,
  and available equipment; get a personalized weekly split back instantly. Uses a built-in
  rule-based exercise-selection engine, and will automatically call the Anthropic API instead if
  you set `ANTHROPIC_API_KEY` (see below).
- **Calorie tracker** — log meals with quick food suggestions (built-in nutrition reference table),
  see daily totals against your goal, and net calories after Apple Health calories burned.
- **Apple Health sync** — a `/api/health/sync` endpoint accepts daily calories burned, steps, and
  workout data. See [Apple Health](#apple-sign-in--apple-health) for how to actually feed it data.

## Tech stack

- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT auth, Passport (Google OAuth)
- **Frontend**: React (Vite), React Router, Tailwind CSS v4, Axios, lucide-react icons

## Project structure

```
backend/    Express API (src/models, controllers, routes, services)
frontend/   React SPA (src/pages, components, context)
```

## Getting started

### 1. Backend

```bash
cd backend
cp .env.example .env   # then fill in MONGODB_URI, JWT_SECRET, etc.
npm install
npm run dev             # starts on http://localhost:5000
```

You need a running MongoDB instance — either local (`mongod`) or a free
[MongoDB Atlas](https://www.mongodb.com/atlas) cluster — and to put its connection string in
`MONGODB_URI`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev             # starts on http://localhost:5173, proxies /api to :5000
```

Open http://localhost:5173, sign up, and you're in.

## Configuring Google Sign-In

1. Create OAuth credentials at the [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
   (type: Web application).
2. Add `http://localhost:5000/api/auth/google/callback` as an authorized redirect URI.
3. Put the client ID/secret into `backend/.env` as `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`.
4. Restart the backend. The "Continue with Google" button will now redirect to the real OAuth flow.

If these variables aren't set, the server disables the Google routes and the button shows a
friendly "not configured yet" message instead of failing silently.

## Apple Sign-In & Apple Health

Two different things are commonly called "Apple integration," and both need a paid Apple
Developer Program membership plus native code that this web app alone can't provide:

- **Sign in with Apple** requires an Apple Developer account, a registered Services ID, and a
  private key to verify identity tokens server-side. The button is in the UI and ready to be
  wired up (mirror the Google OAuth pattern in `backend/src/config/passport.js` with
  `passport-apple` once you have credentials), but ships disabled by default since there's no
  way to test it without those credentials.
- **Apple Health** data (steps, active/resting calories, workouts) only lives on-device and is
  only accessible to native iOS apps via HealthKit — a website can never read it directly. The
  practical way to bridge it in is an iOS Shortcut: use the Health app's "Get Health Sample" /
  "Find Health Samples" actions, then "Get Contents of URL" to `POST` the data as JSON to
  `POST /api/health/sync` (with your account's bearer token) whenever a workout finishes. The
  Apple Health page in the app also has a manual-entry form that hits the same endpoint, so you
  can try the feature (and see it reflected in the calorie tracker's "burned" total) without
  setting up a Shortcut first.

## AI workout generator

By default the generator uses a rule-based engine (`backend/src/services/aiWorkoutGenerator.js`)
that picks a training split (full body / upper-lower / push-pull-legs, depending on days per
week), filters exercises by the equipment you have, and adjusts sets/reps/rest by your goal and
experience level — no API key required.

To get richer, free-form plans from Claude instead, set in `backend/.env`:

```
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-sonnet-4-5
```

The service calls the Anthropic Messages API and falls back to the rule-based generator
automatically if the call fails or returns something unparseable.

## Notes

- Calorie/BMR/TDEE math uses the Mifflin-St Jeor equation.
- Rate limiting, CORS, and JWT auth are configured out of the box; update `CLIENT_URL` in
  `backend/.env` if you deploy the frontend somewhere other than `localhost:5173`.
