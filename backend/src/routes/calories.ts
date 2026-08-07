import { Router } from "express";
import { body, query, validationResult } from "express-validator";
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

function dayRange(dateStr: string) {
  const start = new Date(dateStr);
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  return { start, end };
}

router.get(
  "/",
  query("date").isISO8601().withMessage("A valid date is required"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    validate(req);
    const { start, end } = dayRange(req.query.date as string);

    const [entries, user, healthSync] = await Promise.all([
      prisma.foodEntry.findMany({
        where: { userId: req.userId, date: { gte: start, lt: end } },
        orderBy: { createdAt: "asc" },
      }),
      prisma.user.findUnique({ where: { id: req.userId } }),
      prisma.healthSync.findUnique({
        where: { userId_date: { userId: req.userId!, date: start } },
      }),
    ]);

    const consumed = entries.reduce(
      (acc, e) => ({
        calories: acc.calories + e.calories,
        proteinG: acc.proteinG + (e.proteinG ?? 0),
        carbsG: acc.carbsG + (e.carbsG ?? 0),
        fatG: acc.fatG + (e.fatG ?? 0),
      }),
      { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
    );

    const burned = healthSync?.caloriesBurned ?? 0;

    res.json({
      entries,
      consumed,
      burned,
      net: consumed.calories - burned,
      goals: {
        calories: user?.dailyCalorieGoal ?? 2200,
        proteinG: user?.proteinGoalG ?? 150,
        carbsG: user?.carbsGoalG ?? 220,
        fatG: user?.fatGoalG ?? 70,
      },
    });
  })
);

router.post(
  "/",
  body("date").isISO8601().withMessage("A valid date is required"),
  body("name").trim().notEmpty().withMessage("Food name is required"),
  body("calories").isInt({ min: 0, max: 10000 }).withMessage("Calories must be a valid number"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    validate(req);
    const { date, mealType, name, calories, proteinG, carbsG, fatG, servingInfo } = req.body as {
      date: string;
      mealType?: string;
      name: string;
      calories: number;
      proteinG?: number;
      carbsG?: number;
      fatG?: number;
      servingInfo?: string;
    };

    const entry = await prisma.foodEntry.create({
      data: {
        userId: req.userId!,
        date: dayRange(date).start,
        mealType: (mealType as any) ?? "SNACK",
        name,
        calories,
        proteinG,
        carbsG,
        fatG,
        servingInfo,
      },
    });

    res.status(201).json({ entry });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const entry = await prisma.foodEntry.findUnique({ where: { id: req.params.id } });
    if (!entry || entry.userId !== req.userId) {
      throw new ApiError(404, "Food entry not found");
    }
    await prisma.foodEntry.delete({ where: { id: entry.id } });
    res.status(204).send();
  })
);

export default router;
