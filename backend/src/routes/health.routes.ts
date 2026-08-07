import { Router } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { asyncHandler, ApiError } from "../middleware/errorHandler";
import { requireAuth } from "../middleware/auth";
import { dayKey } from "../utils/random";

const router = Router();

// ---------------------------------------------------------------------------
// Apple Health sync webhook.
//
// True native HealthKit access requires an iOS app; this backend instead
// exposes a webhook + per-user token that third-party export tools (e.g. the
// "Health Auto Export" iOS app, or a small companion Shortcuts automation)
// can POST HealthKit data to. Each user gets a unique `healthSyncToken` from
// Settings and pastes it into the exporter's webhook config, pointed at
// POST /api/health/sync with header `X-Health-Sync-Token: <token>`.
// ---------------------------------------------------------------------------

const syncEntrySchema = z.object({
  date: z.string().datetime(),
  activeCalories: z.number().min(0).max(20000).optional(),
  totalCalories: z.number().min(0).max(20000).optional(),
  steps: z.number().int().min(0).max(200000).optional(),
  workoutType: z.string().max(80).optional(),
  durationMinutes: z.number().min(0).max(1440).optional(),
});

const syncSchema = z.object({
  entries: z.array(syncEntrySchema).min(1).max(500),
});

router.post(
  "/sync",
  asyncHandler(async (req, res) => {
    const token = req.header("X-Health-Sync-Token");
    if (!token) throw new ApiError(401, "Missing X-Health-Sync-Token header");

    const user = await prisma.user.findUnique({ where: { healthSyncToken: token } });
    if (!user) throw new ApiError(401, "Invalid health sync token");

    const { entries } = syncSchema.parse(req.body);

    const created = await prisma.$transaction(
      entries.map((e) =>
        prisma.healthSync.create({
          data: {
            userId: user.id,
            source: "apple_health",
            date: dayKey(e.date),
            activeCalories: e.activeCalories ? Math.round(e.activeCalories) : undefined,
            totalCalories: e.totalCalories ? Math.round(e.totalCalories) : undefined,
            steps: e.steps,
            workoutType: e.workoutType,
            durationMinutes: e.durationMinutes ? Math.round(e.durationMinutes) : undefined,
            raw: JSON.stringify(e),
          },
        })
      )
    );

    res.status(201).json({ imported: created.length });
  })
);

router.use(requireAuth);

router.get(
  "/entries",
  asyncHandler(async (req, res) => {
    const userId = req.userId!;
    const from = req.query.from ? new Date(String(req.query.from)) : undefined;
    const to = req.query.to ? new Date(String(req.query.to)) : undefined;

    const entries = await prisma.healthSync.findMany({
      where: { userId, ...(from || to ? { date: { gte: from, lte: to } } : {}) },
      orderBy: { date: "desc" },
      take: 200,
    });

    res.json({ entries });
  })
);

// Manual entry, useful when a user wants to log an Apple Watch workout
// without setting up the automated export.
const manualEntrySchema = z.object({
  date: z.string().datetime().optional(),
  activeCalories: z.number().min(0).max(20000).optional(),
  workoutType: z.string().max(80).optional(),
  durationMinutes: z.number().min(0).max(1440).optional(),
  steps: z.number().int().min(0).max(200000).optional(),
});

router.post(
  "/entries",
  asyncHandler(async (req, res) => {
    const data = manualEntrySchema.parse(req.body);
    const userId = req.userId!;

    const entry = await prisma.healthSync.create({
      data: {
        userId,
        source: "manual",
        date: dayKey(data.date ? new Date(data.date) : new Date()),
        activeCalories: data.activeCalories,
        workoutType: data.workoutType,
        durationMinutes: data.durationMinutes,
        steps: data.steps,
      },
    });

    res.status(201).json({ entry });
  })
);

export default router;
