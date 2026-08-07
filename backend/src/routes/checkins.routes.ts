import { Router } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { asyncHandler, ApiError } from "../middleware/errorHandler";
import { requireAuth } from "../middleware/auth";
import { dayKey } from "../utils/random";

const router = Router();
router.use(requireAuth);

function computeStreak(sortedDatesDesc: Date[]): { current: number; longest: number } {
  if (sortedDatesDesc.length === 0) return { current: 0, longest: 0 };

  const days = sortedDatesDesc.map((d) => dayKey(d).getTime());
  const uniqueDays = Array.from(new Set(days)).sort((a, b) => b - a);

  const oneDay = 24 * 60 * 60 * 1000;
  const today = dayKey(new Date()).getTime();

  let current = 0;
  if (uniqueDays[0] === today || uniqueDays[0] === today - oneDay) {
    current = 1;
    for (let i = 0; i < uniqueDays.length - 1; i++) {
      if (uniqueDays[i] - uniqueDays[i + 1] === oneDay) current++;
      else break;
    }
  }

  let longest = 1;
  let run = 1;
  for (let i = 0; i < uniqueDays.length - 1; i++) {
    if (uniqueDays[i] - uniqueDays[i + 1] === oneDay) {
      run++;
    } else {
      longest = Math.max(longest, run);
      run = 1;
    }
  }
  longest = Math.max(longest, run);

  return { current, longest };
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const userId = req.userId!;
    const from = req.query.from ? new Date(String(req.query.from)) : undefined;
    const to = req.query.to ? new Date(String(req.query.to)) : undefined;

    const checkIns = await prisma.gymCheckIn.findMany({
      where: {
        userId,
        ...(from || to ? { date: { gte: from, lte: to } } : {}),
      },
      orderBy: { date: "desc" },
    });

    const streak = computeStreak(checkIns.map((c) => c.date));

    res.json({ checkIns, streak, totalCheckIns: checkIns.length });
  })
);

const createSchema = z.object({
  date: z.string().datetime().optional(),
  note: z.string().max(300).optional(),
});

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { date, note } = createSchema.parse(req.body);
    const userId = req.userId!;
    const normalized = dayKey(date ? new Date(date) : new Date());

    const existing = await prisma.gymCheckIn.findUnique({
      where: { userId_date: { userId, date: normalized } },
    });
    if (existing) throw new ApiError(409, "You've already checked in for that day");

    const checkIn = await prisma.gymCheckIn.create({
      data: { userId, date: normalized, note },
    });

    res.status(201).json({ checkIn });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const userId = req.userId!;
    const checkIn = await prisma.gymCheckIn.findUnique({ where: { id: req.params.id } });
    if (!checkIn || checkIn.userId !== userId) throw new ApiError(404, "Check-in not found");
    await prisma.gymCheckIn.delete({ where: { id: checkIn.id } });
    res.status(204).send();
  })
);

export default router;
