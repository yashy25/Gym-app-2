# SweatSync

A full-stack app for gym buddies to build workout plans together, log every session, track calories, get an AI-built training plan, and pull in calorie-burn data from Apple Health.

## Features

- **Accounts** — email/password signup & login, or Google Sign-In. JWT-based sessions.
- **Shared workout plans** — build a multi-day plan (exercises, sets, reps, rest) and invite your gym buddies to it with a short invite code. Everyone with the code trains from the same plan.
- **AI workout generator** — answer a short questionnaire (goal, experience, days/week, equipment, injuries, age/weight/height) and get a personalized weekly plan. Uses the Claude API when `ANTHROPIC_API_KEY` is configured, and otherwise falls back to a built-in rule-based generator, so the feature works with zero configuration.
- **Gym log** — log each visit (date, duration, plan used, calories burned, notes), see your current streak and weekly visit count.
- **Calorie tracker** — log meals (with macros) and calories burned, see a daily summary against your calorie goal.
- **Apple Health integration** — since HealthKit is only reachable from a native iOS app, SweatSync supports importing an `export.xml` from the iOS Health app (Health app → profile icon → *Export All Health Data*), or a JSON payload from a Shortcuts automation. Imported entries show up in the calorie tracker as "burned" calories.

## Stack

- **Backend**: Node.js, Express, TypeScript, Prisma ORM, SQLite (swap to Postgres for production — see below), JWT auth, Zod validation.
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, React Router.

## Project layout

```
server/   Express API (src/routes, src/controllers, src/services, prisma/schema.prisma)
client/   React app (src/pages, src/components, src/context, src/api)
```

## Getting started

### 1. Backend

```bash
cd server
cp .env.example .env
npm install
npx prisma migrate dev   # creates dev.db and applies the schema
npm run dev               # http://localhost:4000
```

The default `.env` uses SQLite (`DATABASE_URL="file:./dev.db"`), so there's nothing else to configure to get the API running. Optional env vars:

| Var | Purpose |
|---|---|
| `JWT_SECRET` | Sign JWTs — set a real random value outside of local dev |
| `GOOGLE_CLIENT_ID` | Enables Google Sign-In (server-side ID token verification) |
| `ANTHROPIC_API_KEY` | Enables the Claude-backed AI workout generator (otherwise the rule-based generator is used) |
| `CLIENT_URL` | Origin allowed by CORS (defaults to `http://localhost:5173`) |

### 2. Frontend

```bash
cd client
npm install
npm run dev   # http://localhost:5173, proxies /api to :4000
```

To enable the Google Sign-In button, create `client/.env.local`:

```
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
```

(Use the **same** client ID as `GOOGLE_CLIENT_ID` on the server.) Without it, the Google button renders disabled and email/password signup still works fully.

## Configuring Google Sign-In

1. Create an OAuth client (type: Web application) at the [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
2. Add `http://localhost:5173` to Authorized JavaScript origins for local dev (and your production origin when you deploy).
3. Put the client ID in `server/.env` (`GOOGLE_CLIENT_ID`) and `client/.env.local` (`VITE_GOOGLE_CLIENT_ID`).

## Configuring the AI workout generator

Set `ANTHROPIC_API_KEY` in `server/.env` to have the generator call the Claude API for a genuinely personalized plan (model configurable via `ANTHROPIC_MODEL`, default `claude-sonnet-5`). Without a key, requests are served by a deterministic rule-based generator (`server/src/services/ruleBasedGenerator.ts`) that still adapts to goal, split length, equipment, and stated injuries — so the feature is always usable.

## Apple Health

Browsers cannot read HealthKit directly — only native iOS apps can. SweatSync supports two ways to bring that data in, both on the Profile page:

1. **Manual export**: iPhone Health app → profile icon (top right) → *Export All Health Data* → AirDrop/upload the `export.xml` to SweatSync's Apple Health import.
2. **Automated**: build an iOS Shortcuts automation that POSTs a small JSON array (`[{ "date": "2026-08-07", "activityType": "Running", "calories": 420, "durationMinutes": 35 }]`) to `POST /api/health/apple/import` with a `multipart/form-data` `file` field, authenticated with the user's bearer token.

Both paths write into `BurnedCalorieEntry` with `source: APPLE_HEALTH`, which shows up in the calorie tracker's daily summary.

## Switching to PostgreSQL for production

The Prisma schema defaults to SQLite for a zero-config local setup. To move to Postgres:

1. In `server/prisma/schema.prisma`, change the datasource block:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. Set `DATABASE_URL` to your Postgres connection string.
3. Run `npx prisma migrate dev` to generate a fresh migration for Postgres (SQLite and Postgres migrations aren't interchangeable — delete the `prisma/migrations` folder first if you're starting clean).

## Production build

```bash
cd server && npm run build && npm start
cd client && npm run build   # outputs client/dist, serve with any static host / reverse proxy to the API
```
