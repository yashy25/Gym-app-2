import { Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { startOfDay, endOfDay } from "../utils/date";
import { foodDatabase } from "../data/foods";

export const searchFoods = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const q = typeof req.query.q === "string" ? req.query.q.toLowerCase() : "";
  const results = q ? foodDatabase.filter((f) => f.name.toLowerCase().includes(q)) : foodDatabase.slice(0, 10);
  res.json({ results: results.slice(0, 20) });
});

const createEntrySchema = z.object({
  date: z.coerce.date().optional(),
  mealType: z.enum(["BREAKFAST", "LUNCH", "DINNER", "SNACK"]).default("SNACK"),
  name: z.string().min(1).max(120),
  calories: z.number().int().min(0).max(10000),
  proteinG: z.number().min(0).max(1000).optional(),
  carbsG: z.number().min(0).max(1000).optional(),
  fatG: z.number().min(0).max(1000).optional(),
  servingQty: z.number().min(0.1).max(50).optional(),
});

export const createEntry = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const data = createEntrySchema.parse(req.body);
  const entry = await prisma.nutritionEntry.create({
    data: { ...data, date: data.date ?? new Date(), userId: req.userId! },
  });
  res.status(201).json({ entry });
});

export const listEntries = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const dateParam = typeof req.query.date === "string" ? new Date(req.query.date) : new Date();

  const entries = await prisma.nutritionEntry.findMany({
    where: { userId: req.userId, date: { gte: startOfDay(dateParam), lte: endOfDay(dateParam) } },
    orderBy: { createdAt: "asc" },
  });

  const totals = entries.reduce(
    (acc, e) => {
      acc.calories += e.calories;
      acc.proteinG += e.proteinG ?? 0;
      acc.carbsG += e.carbsG ?? 0;
      acc.fatG += e.fatG ?? 0;
      return acc;
    },
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );

  res.json({ entries, totals });
});

export const deleteEntry = asyncHandler(async (req: AuthedRequest, res: Response) => {
  await prisma.nutritionEntry.deleteMany({ where: { id: req.params.id, userId: req.userId } });
  res.status(204).send();
});

export const weeklySummary = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const entries = await prisma.nutritionEntry.findMany({
    where: { userId: req.userId, date: { gte: startOfDay(sevenDaysAgo) } },
    select: { date: true, calories: true },
  });

  const byDay = new Map<string, number>();
  for (const e of entries) {
    const key = startOfDay(e.date).toISOString().slice(0, 10);
    byDay.set(key, (byDay.get(key) ?? 0) + e.calories);
  }

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sevenDaysAgo);
    d.setDate(d.getDate() + i);
    const key = startOfDay(d).toISOString().slice(0, 10);
    return { date: key, calories: byDay.get(key) ?? 0 };
  });

  res.json({ days });
});
