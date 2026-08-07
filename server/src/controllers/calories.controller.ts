import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { HttpError } from '../utils/HttpError';
import { AuthedRequest } from '../middleware/auth';

const foodSchema = z.object({
  date: z.string().min(10),
  mealType: z.enum(['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK']),
  foodName: z.string().min(1).max(150),
  calories: z.number().int().min(0).max(10000),
  proteinG: z.number().min(0).max(1000).nullable().optional(),
  carbsG: z.number().min(0).max(1000).nullable().optional(),
  fatG: z.number().min(0).max(1000).nullable().optional(),
});

export async function addFoodEntry(req: AuthedRequest, res: Response) {
  const data = foodSchema.parse(req.body);
  const entry = await prisma.calorieEntry.create({
    data: { ...data, date: new Date(data.date), userId: req.userId! },
  });
  res.status(201).json({ entry });
}

export async function listFoodEntries(req: AuthedRequest, res: Response) {
  const { date } = req.query as { date?: string };
  const entries = await prisma.calorieEntry.findMany({
    where: {
      userId: req.userId!,
      ...(date ? { date: { gte: startOfDay(date), lte: endOfDay(date) } } : {}),
    },
    orderBy: { createdAt: 'asc' },
  });
  res.json({ entries });
}

export async function deleteFoodEntry(req: AuthedRequest, res: Response) {
  const { id } = req.params;
  const entry = await prisma.calorieEntry.findUnique({ where: { id } });
  if (!entry || entry.userId !== req.userId) throw new HttpError(404, 'Entry not found');
  await prisma.calorieEntry.delete({ where: { id } });
  res.status(204).send();
}

const burnedSchema = z.object({
  date: z.string().min(10),
  activityType: z.string().min(1).max(100),
  calories: z.number().int().min(0).max(10000),
  durationMinutes: z.number().int().min(0).max(1000).nullable().optional(),
});

export async function addBurnedEntry(req: AuthedRequest, res: Response) {
  const data = burnedSchema.parse(req.body);
  const entry = await prisma.burnedCalorieEntry.create({
    data: { ...data, date: new Date(data.date), userId: req.userId!, source: 'MANUAL' },
  });
  res.status(201).json({ entry });
}

export async function listBurnedEntries(req: AuthedRequest, res: Response) {
  const { date } = req.query as { date?: string };
  const entries = await prisma.burnedCalorieEntry.findMany({
    where: {
      userId: req.userId!,
      ...(date ? { date: { gte: startOfDay(date), lte: endOfDay(date) } } : {}),
    },
    orderBy: { createdAt: 'asc' },
  });
  res.json({ entries });
}

export async function deleteBurnedEntry(req: AuthedRequest, res: Response) {
  const { id } = req.params;
  const entry = await prisma.burnedCalorieEntry.findUnique({ where: { id } });
  if (!entry || entry.userId !== req.userId) throw new HttpError(404, 'Entry not found');
  await prisma.burnedCalorieEntry.delete({ where: { id } });
  res.status(204).send();
}

export async function getSummary(req: AuthedRequest, res: Response) {
  const { date } = req.query as { date?: string };
  if (!date) throw new HttpError(400, 'date query parameter is required');

  const [foodEntries, burnedEntries, user] = await Promise.all([
    prisma.calorieEntry.findMany({
      where: { userId: req.userId!, date: { gte: startOfDay(date), lte: endOfDay(date) } },
    }),
    prisma.burnedCalorieEntry.findMany({
      where: { userId: req.userId!, date: { gte: startOfDay(date), lte: endOfDay(date) } },
    }),
    prisma.user.findUnique({ where: { id: req.userId! } }),
  ]);

  const consumed = foodEntries.reduce((sum, e) => sum + e.calories, 0);
  const burned = burnedEntries.reduce((sum, e) => sum + e.calories, 0);
  const goal = user?.dailyCalorieGoal ?? null;

  res.json({
    date,
    consumed,
    burned,
    net: consumed - burned,
    goal,
    remaining: goal !== null ? goal - consumed + burned : null,
    protein: foodEntries.reduce((sum, e) => sum + (e.proteinG ?? 0), 0),
    carbs: foodEntries.reduce((sum, e) => sum + (e.carbsG ?? 0), 0),
    fat: foodEntries.reduce((sum, e) => sum + (e.fatG ?? 0), 0),
  });
}

function startOfDay(dateStr: string): Date {
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(dateStr: string): Date {
  const d = new Date(dateStr);
  d.setHours(23, 59, 59, 999);
  return d;
}
