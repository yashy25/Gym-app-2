import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";

const router = Router();
router.use(requireAuth);

router.get("/", async (req: AuthedRequest, res: Response) => {
  const { from, to } = req.query as { from?: string; to?: string };
  const checkIns = await prisma.gymCheckIn.findMany({
    where: {
      userId: req.userId,
      date: {
        gte: from ? new Date(from) : undefined,
        lte: to ? new Date(to) : undefined,
      },
    },
    include: { plan: { select: { id: true, name: true } } },
    orderBy: { date: "desc" },
  });
  res.json({ checkIns });
});

router.get("/streak", async (req: AuthedRequest, res: Response) => {
  const checkIns = await prisma.gymCheckIn.findMany({
    where: { userId: req.userId },
    orderBy: { date: "desc" },
    select: { date: true },
  });

  const days = new Set(checkIns.map((c) => c.date.toISOString().slice(0, 10)));
  let streak = 0;
  const cursor = new Date();
  // If they haven't checked in today yet, still allow yesterday to count as an active streak.
  if (!days.has(cursor.toISOString().slice(0, 10))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  res.json({ streak, totalCheckIns: checkIns.length });
});

const createCheckInSchema = z.object({
  date: z.string().datetime(),
  durationMinutes: z.number().int().positive().optional(),
  caloriesBurned: z.number().int().nonnegative().optional(),
  notes: z.string().max(500).optional(),
  planId: z.string().optional(),
});

router.post("/", async (req: AuthedRequest, res: Response) => {
  const data = createCheckInSchema.parse(req.body);
  const checkIn = await prisma.gymCheckIn.create({
    data: { ...data, date: new Date(data.date), userId: req.userId! },
  });
  res.status(201).json({ checkIn });
});

router.delete("/:checkInId", async (req: AuthedRequest, res: Response) => {
  const checkIn = await prisma.gymCheckIn.findUnique({ where: { id: req.params.checkInId } });
  if (!checkIn || checkIn.userId !== req.userId) {
    throw new ApiError(404, "Check-in not found");
  }
  await prisma.gymCheckIn.delete({ where: { id: checkIn.id } });
  res.status(204).send();
});

export default router;
