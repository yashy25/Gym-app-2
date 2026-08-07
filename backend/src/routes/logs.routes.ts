import { Router } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { asyncHandler, ApiError } from "../middleware/errorHandler";
import { requireAuth } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const userId = req.userId!;
    const limit = Math.min(Number(req.query.limit ?? 50), 200);
    const logs = await prisma.workoutLog.findMany({
      where: { userId },
      orderBy: { date: "desc" },
      take: limit,
      include: { plan: { select: { id: true, title: true } } },
    });
    res.json({
      logs: logs.map((l) => ({
        ...l,
        exercisesCompleted: l.exercisesCompleted ? JSON.parse(l.exercisesCompleted) : [],
      })),
    });
  })
);

const createSchema = z.object({
  planId: z.string().optional(),
  date: z.string().datetime().optional(),
  durationMinutes: z.number().int().min(0).max(600).optional(),
  caloriesBurned: z.number().int().min(0).max(5000).optional(),
  notes: z.string().max(1000).optional(),
  exercisesCompleted: z
    .array(
      z.object({
        name: z.string(),
        sets: z.number().int().optional(),
        reps: z.string().optional(),
        weightKg: z.number().optional(),
      })
    )
    .optional(),
});

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = createSchema.parse(req.body);
    const userId = req.userId!;

    const log = await prisma.workoutLog.create({
      data: {
        userId,
        planId: data.planId,
        date: data.date ? new Date(data.date) : new Date(),
        durationMinutes: data.durationMinutes,
        caloriesBurned: data.caloriesBurned,
        notes: data.notes,
        exercisesCompleted: data.exercisesCompleted ? JSON.stringify(data.exercisesCompleted) : undefined,
      },
    });

    res.status(201).json({ log });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const userId = req.userId!;
    const log = await prisma.workoutLog.findUnique({ where: { id: req.params.id } });
    if (!log || log.userId !== userId) throw new ApiError(404, "Log not found");
    await prisma.workoutLog.delete({ where: { id: log.id } });
    res.status(204).send();
  })
);

export default router;
