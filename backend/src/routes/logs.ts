import { Router } from "express";
import { body, validationResult } from "express-validator";
import { prisma } from "../config/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../middleware/errorHandler";
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

function validate(req: any) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    throw new ApiError(400, result.array()[0].msg as string);
  }
}

// --- Gym check-ins: a lightweight "I went to the gym today" log ---

router.get(
  "/checkins",
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const checkIns = await prisma.gymCheckIn.findMany({
      where: { userId: req.userId },
      orderBy: { date: "desc" },
      take: 400,
    });
    res.json({ checkIns });
  })
);

router.post(
  "/checkins",
  body("date").isISO8601().withMessage("A valid date is required"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    validate(req);
    const { date, note } = req.body as { date: string; note?: string };

    const checkIn = await prisma.gymCheckIn.upsert({
      where: { userId_date: { userId: req.userId!, date: new Date(date) } },
      update: { note },
      create: { userId: req.userId!, date: new Date(date), note },
    });

    res.status(201).json({ checkIn });
  })
);

router.delete(
  "/checkins/:id",
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const checkIn = await prisma.gymCheckIn.findUnique({ where: { id: req.params.id } });
    if (!checkIn || checkIn.userId !== req.userId) {
      throw new ApiError(404, "Check-in not found");
    }
    await prisma.gymCheckIn.delete({ where: { id: checkIn.id } });
    res.status(204).send();
  })
);

// --- Workout logs: a completed session, optionally tied to a plan ---

router.get(
  "/workouts",
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const logs = await prisma.workoutLog.findMany({
      where: { userId: req.userId },
      include: { exercises: true, plan: { select: { id: true, name: true } } },
      orderBy: { date: "desc" },
      take: 100,
    });
    res.json({ logs });
  })
);

router.post(
  "/workouts",
  body("date").isISO8601().withMessage("A valid date is required"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    validate(req);
    const { date, planId, durationMinutes, caloriesBurned, notes, exercises } = req.body as {
      date: string;
      planId?: string;
      durationMinutes?: number;
      caloriesBurned?: number;
      notes?: string;
      exercises?: { name: string; sets?: number; reps?: string; weightKg?: number }[];
    };

    const log = await prisma.workoutLog.create({
      data: {
        userId: req.userId!,
        planId,
        date: new Date(date),
        durationMinutes,
        caloriesBurned,
        notes,
        source: "MANUAL",
        exercises: {
          create: (exercises ?? []).map((ex, index) => ({
            name: ex.name,
            sets: ex.sets,
            reps: ex.reps,
            weightKg: ex.weightKg,
            order: index,
          })),
        },
      },
      include: { exercises: true },
    });

    // Logging a workout also counts as a gym check-in for that day.
    const dayOnly = new Date(date);
    dayOnly.setUTCHours(0, 0, 0, 0);
    await prisma.gymCheckIn.upsert({
      where: { userId_date: { userId: req.userId!, date: dayOnly } },
      update: {},
      create: { userId: req.userId!, date: dayOnly },
    });

    res.status(201).json({ log });
  })
);

router.delete(
  "/workouts/:id",
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const log = await prisma.workoutLog.findUnique({ where: { id: req.params.id } });
    if (!log || log.userId !== req.userId) {
      throw new ApiError(404, "Workout log not found");
    }
    await prisma.workoutLog.delete({ where: { id: log.id } });
    res.status(204).send();
  })
);

export default router;
