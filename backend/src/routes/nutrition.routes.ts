import { Router } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { asyncHandler, ApiError } from "../middleware/errorHandler";
import { requireAuth } from "../middleware/auth";
import { dayKey } from "../utils/random";
import { calculateBmr, calculateGoalCalories, calculateTdee } from "../services/nutrition.service";

const router = Router();
router.use(requireAuth);

router.get(
  "/entries",
  asyncHandler(async (req, res) => {
    const userId = req.userId!;
    const dateParam = req.query.date ? new Date(String(req.query.date)) : new Date();
    const date = dayKey(dateParam);

    const entries = await prisma.foodEntry.findMany({
      where: { userId, date },
      orderBy: { createdAt: "asc" },
    });

    res.json({ date, entries });
  })
);

const createSchema = z.object({
  date: z.string().datetime().optional(),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  name: z.string().min(1).max(150),
  calories: z.number().int().min(0).max(10000),
  protein: z.number().min(0).max(1000).optional(),
  carbs: z.number().min(0).max(1000).optional(),
  fat: z.number().min(0).max(1000).optional(),
});

router.post(
  "/entries",
  asyncHandler(async (req, res) => {
    const data = createSchema.parse(req.body);
    const userId = req.userId!;
    const date = dayKey(data.date ? new Date(data.date) : new Date());

    const entry = await prisma.foodEntry.create({
      data: { ...data, date, userId },
    });

    res.status(201).json({ entry });
  })
);

router.delete(
  "/entries/:id",
  asyncHandler(async (req, res) => {
    const userId = req.userId!;
    const entry = await prisma.foodEntry.findUnique({ where: { id: req.params.id } });
    if (!entry || entry.userId !== userId) throw new ApiError(404, "Food entry not found");
    await prisma.foodEntry.delete({ where: { id: entry.id } });
    res.status(204).send();
  })
);

router.get(
  "/summary",
  asyncHandler(async (req, res) => {
    const userId = req.userId!;
    const dateParam = req.query.date ? new Date(String(req.query.date)) : new Date();
    const date = dayKey(dateParam);

    const [entries, user, healthSyncs] = await Promise.all([
      prisma.foodEntry.findMany({ where: { userId, date } }),
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.healthSync.findMany({ where: { userId, date } }),
    ]);

    const consumed = entries.reduce(
      (acc, e) => ({
        calories: acc.calories + e.calories,
        protein: acc.protein + (e.protein ?? 0),
        carbs: acc.carbs + (e.carbs ?? 0),
        fat: acc.fat + (e.fat ?? 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );

    let target: { bmr: number; tdee: number; goalCalories: number } | null = null;
    if (user?.weightKg && user?.heightCm && user?.age && user?.sex) {
      const bmr = calculateBmr({ weightKg: user.weightKg, heightCm: user.heightCm, age: user.age, sex: user.sex as any });
      const tdee = calculateTdee(bmr, user.activityLevel ?? "sedentary");
      const goalCalories = calculateGoalCalories(tdee, user.goal ?? "general_fitness");
      target = { bmr, tdee, goalCalories };
    }

    const exerciseCaloriesFromHealth = healthSyncs.reduce((sum, h) => sum + (h.activeCalories ?? 0), 0);
    const workoutLogsToday = await prisma.workoutLog.findMany({ where: { userId, date } });
    const exerciseCaloriesFromLogs = workoutLogsToday.reduce((sum, l) => sum + (l.caloriesBurned ?? 0), 0);
    const caloriesBurnedExercise = exerciseCaloriesFromHealth || exerciseCaloriesFromLogs;

    const netCalories = target
      ? consumed.calories - caloriesBurnedExercise
      : consumed.calories - caloriesBurnedExercise;

    res.json({
      date,
      consumed,
      target,
      caloriesBurnedExercise,
      netCalories,
      remaining: target ? target.goalCalories - netCalories : null,
    });
  })
);

export default router;
