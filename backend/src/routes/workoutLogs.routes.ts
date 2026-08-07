import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { requireAuth } from "../middleware/auth";
import { notFound, forbidden } from "../utils/httpError";

const router = Router();
router.use(requireAuth);

const createLogSchema = z.object({
  planId: z.string().optional(),
  date: z.string().datetime().optional(),
  durationMinutes: z.number().int().min(1).max(600).optional(),
  caloriesBurned: z.number().int().min(0).max(5000).optional(),
  notes: z.string().max(1000).optional(),
});

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const logs = await prisma.workoutLog.findMany({
      where: { userId: req.userId },
      include: { plan: { select: { id: true, name: true } } },
      orderBy: { date: "desc" },
      take: 200,
    });
    res.json({ logs });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = createLogSchema.parse(req.body);
    const log = await prisma.workoutLog.create({
      data: {
        userId: req.userId!,
        planId: data.planId,
        date: data.date ? new Date(data.date) : new Date(),
        durationMinutes: data.durationMinutes,
        caloriesBurned: data.caloriesBurned,
        notes: data.notes,
      },
    });
    res.status(201).json({ log });
  })
);

router.delete(
  "/:logId",
  asyncHandler(async (req, res) => {
    const log = await prisma.workoutLog.findUnique({ where: { id: req.params.logId } });
    if (!log) throw notFound("Log not found");
    if (log.userId !== req.userId) throw forbidden("Not your log");
    await prisma.workoutLog.delete({ where: { id: log.id } });
    res.status(204).send();
  })
);

export default router;
