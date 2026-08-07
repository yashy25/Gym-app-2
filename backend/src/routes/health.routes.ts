import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

/**
 * Apple HealthKit can only be read from a native iOS/watchOS app - a browser
 * cannot access it directly. The supported integration path is:
 *   1. The user runs the "Sync to <App>" Apple Shortcut (or our companion app)
 *      which reads HealthKit workouts and POSTs them here.
 *   2. Or the user exports Health data from the Health app and uploads the
 *      resulting export via this endpoint.
 * Either way, entries land in HealthSyncEntry alongside manual entries.
 */

router.get("/", async (req: AuthedRequest, res: Response) => {
  const { from, to } = req.query as { from?: string; to?: string };
  const entries = await prisma.healthSyncEntry.findMany({
    where: {
      userId: req.userId,
      date: { gte: from ? new Date(from) : undefined, lte: to ? new Date(to) : undefined },
    },
    orderBy: { date: "desc" },
  });
  const totalCaloriesBurned = entries.reduce((sum, e) => sum + e.caloriesBurned, 0);
  res.json({ entries, totalCaloriesBurned });
});

const syncEntrySchema = z.object({
  date: z.string().datetime(),
  workoutType: z.string().optional(),
  durationMinutes: z.number().int().positive().optional(),
  caloriesBurned: z.number().int().nonnegative(),
});

const syncPayloadSchema = z.object({
  entries: z.array(syncEntrySchema).min(1).max(500),
});

router.post("/apple-health/sync", async (req: AuthedRequest, res: Response) => {
  const { entries } = syncPayloadSchema.parse(req.body);

  const created = await prisma.$transaction(
    entries.map((e) =>
      prisma.healthSyncEntry.create({
        data: {
          userId: req.userId!,
          source: "APPLE_HEALTH",
          date: new Date(e.date),
          workoutType: e.workoutType,
          durationMinutes: e.durationMinutes,
          caloriesBurned: e.caloriesBurned,
        },
      })
    )
  );

  res.status(201).json({ created: created.length, entries: created });
});

router.post("/manual", async (req: AuthedRequest, res: Response) => {
  const data = syncEntrySchema.parse(req.body);
  const entry = await prisma.healthSyncEntry.create({
    data: { ...data, date: new Date(data.date), userId: req.userId!, source: "MANUAL" },
  });
  res.status(201).json({ entry });
});

router.delete("/:entryId", async (req: AuthedRequest, res: Response) => {
  const entry = await prisma.healthSyncEntry.findUnique({ where: { id: req.params.entryId } });
  if (!entry || entry.userId !== req.userId) {
    return res.status(404).json({ error: "Entry not found" });
  }
  await prisma.healthSyncEntry.delete({ where: { id: entry.id } });
  res.status(204).send();
});

export default router;
