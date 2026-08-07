import { Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { computeStreak } from "../utils/streak";
import { startOfDay, endOfDay } from "../utils/date";

const createCheckInSchema = z.object({
  date: z.coerce.date().optional(),
  durationMinutes: z.number().int().min(1).max(600).optional(),
  caloriesBurned: z.number().int().min(0).max(5000).optional(),
  notes: z.string().max(300).optional(),
  groupId: z.string().uuid().optional(),
});

export const createCheckIn = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const data = createCheckInSchema.parse(req.body);
  const date = data.date ?? new Date();

  const checkIn = await prisma.checkIn.create({
    data: { ...data, date, userId: req.userId! },
  });
  res.status(201).json({ checkIn });
});

export const listMyCheckIns = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const from = typeof req.query.from === "string" ? new Date(req.query.from) : undefined;
  const to = typeof req.query.to === "string" ? new Date(req.query.to) : undefined;

  const checkIns = await prisma.checkIn.findMany({
    where: {
      userId: req.userId,
      ...(from || to
        ? { date: { ...(from ? { gte: startOfDay(from) } : {}), ...(to ? { lte: endOfDay(to) } : {}) } }
        : {}),
    },
    orderBy: { date: "desc" },
    take: 200,
  });
  res.json({ checkIns });
});

export const getCheckInStats = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const checkIns = await prisma.checkIn.findMany({
    where: { userId: req.userId },
    orderBy: { date: "desc" },
    select: { date: true },
  });

  const streak = computeStreak(checkIns.map((c) => c.date));

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const last30Days = checkIns.filter((c) => c.date >= thirtyDaysAgo).length;

  res.json({
    currentStreak: streak,
    totalCheckIns: checkIns.length,
    last30Days,
  });
});

export const deleteCheckIn = asyncHandler(async (req: AuthedRequest, res: Response) => {
  await prisma.checkIn.deleteMany({ where: { id: req.params.id, userId: req.userId } });
  res.status(204).send();
});
