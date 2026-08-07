import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { HttpError } from '../utils/HttpError';
import { AuthedRequest } from '../middleware/auth';

const logSchema = z.object({
  date: z.string().datetime().or(z.string().min(10)),
  planId: z.string().nullable().optional(),
  durationMinutes: z.number().int().positive().max(1000).nullable().optional(),
  caloriesBurned: z.number().int().positive().max(10000).nullable().optional(),
  notes: z.string().max(1000).nullable().optional(),
});

export async function createLog(req: AuthedRequest, res: Response) {
  const data = logSchema.parse(req.body);
  const log = await prisma.gymLog.create({
    data: {
      userId: req.userId!,
      date: new Date(data.date),
      planId: data.planId ?? null,
      durationMinutes: data.durationMinutes ?? null,
      caloriesBurned: data.caloriesBurned ?? null,
      notes: data.notes ?? null,
    },
  });
  res.status(201).json({ log });
}

export async function listLogs(req: AuthedRequest, res: Response) {
  const { from, to } = req.query as { from?: string; to?: string };
  const logs = await prisma.gymLog.findMany({
    where: {
      userId: req.userId!,
      ...(from || to
        ? {
            date: {
              ...(from ? { gte: new Date(from) } : {}),
              ...(to ? { lte: new Date(to) } : {}),
            },
          }
        : {}),
    },
    include: { plan: { select: { id: true, name: true } } },
    orderBy: { date: 'desc' },
  });
  res.json({ logs });
}

export async function deleteLog(req: AuthedRequest, res: Response) {
  const { id } = req.params;
  const log = await prisma.gymLog.findUnique({ where: { id } });
  if (!log || log.userId !== req.userId) throw new HttpError(404, 'Log not found');
  await prisma.gymLog.delete({ where: { id } });
  res.status(204).send();
}

function toDayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export async function getStats(req: AuthedRequest, res: Response) {
  const logs = await prisma.gymLog.findMany({
    where: { userId: req.userId! },
    orderBy: { date: 'desc' },
    select: { date: true },
  });

  const dayKeys = logs.map((l) => toDayKey(l.date));
  const uniqueDays = Array.from(new Set(dayKeys)).sort((a, b) => (a < b ? 1 : -1));
  const daySet = new Set(uniqueDays);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const cursor = new Date(today);
  if (!daySet.has(toDayKey(cursor))) {
    // no log today yet — the streak can still be "alive" if yesterday was logged
    cursor.setDate(cursor.getDate() - 1);
  }

  let currentStreak = 0;
  while (daySet.has(toDayKey(cursor))) {
    currentStreak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 6);
  const thisWeekCount = uniqueDays.filter((d) => d >= toDayKey(weekAgo)).length;

  res.json({
    totalVisits: logs.length,
    uniqueDaysLogged: uniqueDays.length,
    currentStreak,
    visitsThisWeek: thisWeekCount,
  });
}
