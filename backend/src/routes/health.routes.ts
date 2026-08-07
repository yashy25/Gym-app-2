import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { requireAuth } from "../middleware/auth";
import { nanoid } from "nanoid";

const router = Router();

/**
 * Apple HealthKit cannot be read directly from a web browser — Apple only
 * exposes HealthKit to native iOS/watchOS apps. We support two integration
 * paths instead:
 *   1. Manual logging (below) for users who want to enter Apple Health data by hand.
 *   2. A per-user webhook URL that accepts the JSON payload produced by the
 *      "Health Auto Export" iOS app (a widely-used Shortcuts-based exporter),
 *      so calories burned from Apple Watch/iPhone workouts sync automatically.
 */

router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const activities = await prisma.healthActivity.findMany({
      where: { userId: req.userId },
      orderBy: { date: "desc" },
      take: 100,
    });
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    res.json({
      activities,
      webhookUrl: `${req.protocol}://${req.get("host")}/api/health/apple/webhook/${user?.id}`,
    });
  })
);

const manualEntrySchema = z.object({
  activityType: z.string().min(1).max(100),
  caloriesBurned: z.number().int().min(0).max(10000),
  durationMinutes: z.number().int().min(0).max(600).optional(),
  date: z.string().datetime().optional(),
});

router.post(
  "/manual",
  asyncHandler(async (req, res) => {
    const data = manualEntrySchema.parse(req.body);
    const activity = await prisma.healthActivity.create({
      data: {
        userId: req.userId!,
        source: "MANUAL",
        activityType: data.activityType,
        caloriesBurned: data.caloriesBurned,
        durationMinutes: data.durationMinutes,
        date: data.date ? new Date(data.date) : new Date(),
      },
    });
    res.status(201).json({ activity });
  })
);

router.delete(
  "/:activityId",
  asyncHandler(async (req, res) => {
    const activity = await prisma.healthActivity.findUnique({ where: { id: req.params.activityId } });
    if (!activity || activity.userId !== req.userId) {
      return res.status(404).json({ error: "Not found" });
    }
    await prisma.healthActivity.delete({ where: { id: activity.id } });
    res.status(204).send();
  })
);

/**
 * Webhook target for the "Health Auto Export" app (or any client that POSTs
 * a compatible payload). Not behind requireAuth — it's authenticated by the
 * unguessable per-user URL instead, the same pattern Health Auto Export expects.
 * Accepted shape (subset): { data: { workouts: [{ name, start, end, activeEnergyBurned: { qty } }] } }
 */
const webhookRouter = Router();

const workoutSchema = z.object({
  name: z.string().optional(),
  start: z.string().optional(),
  end: z.string().optional(),
  duration: z.number().optional(),
  activeEnergyBurned: z.object({ qty: z.number() }).optional(),
  activeEnergy: z.object({ qty: z.number() }).optional(),
});

const healthAutoExportSchema = z.object({
  data: z.object({
    workouts: z.array(workoutSchema).optional(),
  }),
});

webhookRouter.post(
  "/:userId",
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.params.userId } });
    if (!user) return res.status(404).json({ error: "Unknown webhook URL" });

    const parsed = healthAutoExportSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Unrecognized payload shape" });
    }

    const workouts = parsed.data.data.workouts ?? [];
    const created = [];
    for (const w of workouts) {
      const calories = Math.round(w.activeEnergyBurned?.qty ?? w.activeEnergy?.qty ?? 0);
      if (calories <= 0) continue;
      const start = w.start ? new Date(w.start) : new Date();
      const durationMinutes = w.duration
        ? Math.round(w.duration / 60)
        : w.start && w.end
        ? Math.round((new Date(w.end).getTime() - new Date(w.start).getTime()) / 60000)
        : undefined;

      const activity = await prisma.healthActivity.create({
        data: {
          userId: user.id,
          source: "APPLE_HEALTH",
          activityType: w.name ?? "Workout",
          caloriesBurned: calories,
          durationMinutes,
          date: start,
        },
      });
      created.push(activity);
    }

    res.status(201).json({ imported: created.length });
  })
);

router.post(
  "/rotate-webhook",
  asyncHandler(async (req, res) => {
    // The webhook is keyed by user id, which is stable; this endpoint exists
    // for symmetry / future use (e.g. rotating to a random token) and simply
    // echoes back the current URL today.
    res.json({ webhookUrl: `${req.protocol}://${req.get("host")}/api/health/apple/webhook/${req.userId}`, token: nanoid(12) });
  })
);

export { webhookRouter };
export default router;
