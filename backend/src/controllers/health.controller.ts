import { Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { generateApiKey } from "../utils/apiKey";
import { startOfDay } from "../utils/date";

export const createApiKey = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const label = typeof req.body?.label === "string" ? req.body.label : "Apple Health Sync";
  const key = generateApiKey();
  const apiKey = await prisma.apiKey.create({ data: { key, label, userId: req.userId! } });
  // The raw key is only ever returned once, at creation time.
  res.status(201).json({ id: apiKey.id, key, label: apiKey.label, createdAt: apiKey.createdAt });
});

export const listApiKeys = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const keys = await prisma.apiKey.findMany({
    where: { userId: req.userId },
    select: { id: true, label: true, createdAt: true, lastUsedAt: true },
    orderBy: { createdAt: "desc" },
  });
  res.json({ keys });
});

export const revokeApiKey = asyncHandler(async (req: AuthedRequest, res: Response) => {
  await prisma.apiKey.deleteMany({ where: { id: req.params.id, userId: req.userId } });
  res.status(204).send();
});

const syncEntrySchema = z.object({
  date: z.coerce.date(),
  activeCalories: z.number().int().min(0).max(10000).optional(),
  workoutType: z.string().max(60).optional(),
  durationMinutes: z.number().int().min(0).max(1440).optional(),
  distanceKm: z.number().min(0).max(500).optional(),
  heartRateAvg: z.number().int().min(0).max(260).optional(),
  externalId: z.string().max(200).optional(),
});

const syncBodySchema = z.object({
  entries: z.array(syncEntrySchema).min(1).max(200),
});

/** Called by an iOS Shortcuts automation (or any client) holding a personal API key to push HealthKit workout data in. */
export const syncHealthData = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const { entries } = syncBodySchema.parse(req.body);

  const results = await Promise.all(
    entries.map((entry) =>
      entry.externalId
        ? prisma.healthSync.upsert({
            where: { externalId: entry.externalId },
            update: { ...entry, userId: req.userId! },
            create: { ...entry, userId: req.userId!, source: "APPLE_HEALTH" },
          })
        : prisma.healthSync.create({ data: { ...entry, userId: req.userId!, source: "APPLE_HEALTH" } })
    )
  );

  res.status(201).json({ synced: results.length });
});

export const listHealthEntries = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const entries = await prisma.healthSync.findMany({
    where: { userId: req.userId },
    orderBy: { date: "desc" },
    take: 100,
  });
  res.json({ entries });
});

export const healthSummary = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const entries = await prisma.healthSync.findMany({
    where: { userId: req.userId, date: { gte: startOfDay(sevenDaysAgo) } },
  });

  const totalActiveCalories = entries.reduce((sum, e) => sum + (e.activeCalories ?? 0), 0);
  const totalWorkouts = entries.length;
  const totalMinutes = entries.reduce((sum, e) => sum + (e.durationMinutes ?? 0), 0);

  res.json({ totalActiveCalories, totalWorkouts, totalMinutes, entries });
});
