import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { requireAuth } from "../middleware/auth";
import { forbidden, notFound } from "../utils/httpError";

const router = Router();
router.use(requireAuth);

function dayRange(dateStr?: string) {
  const base = dateStr ? new Date(dateStr) : new Date();
  const start = new Date(base);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const dateParam = typeof req.query.date === "string" ? req.query.date : undefined;
    const { start, end } = dayRange(dateParam);

    const entries = await prisma.calorieEntry.findMany({
      where: { userId: req.userId, date: { gte: start, lt: end } },
      orderBy: { createdAt: "asc" },
    });

    const healthActivities = await prisma.healthActivity.findMany({
      where: { userId: req.userId, date: { gte: start, lt: end } },
      orderBy: { createdAt: "asc" },
    });

    const consumed = entries.reduce((sum, e) => sum + e.calories, 0);
    const burnedFromHealth = healthActivities.reduce((sum, h) => sum + h.caloriesBurned, 0);

    const user = await prisma.user.findUnique({ where: { id: req.userId } });

    res.json({
      date: start.toISOString().slice(0, 10),
      entries,
      healthActivities,
      totals: {
        consumed,
        burnedFromHealth,
        target: user?.dailyCalorieTarget ?? null,
        remaining: user?.dailyCalorieTarget != null ? user.dailyCalorieTarget - consumed + burnedFromHealth : null,
      },
    });
  })
);

const createEntrySchema = z.object({
  name: z.string().min(1).max(150),
  calories: z.number().int().min(0).max(10000),
  proteinG: z.number().min(0).max(1000).optional(),
  carbsG: z.number().min(0).max(1000).optional(),
  fatG: z.number().min(0).max(1000).optional(),
  mealType: z.enum(["BREAKFAST", "LUNCH", "DINNER", "SNACK"]).default("SNACK"),
  date: z.string().datetime().optional(),
});

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = createEntrySchema.parse(req.body);
    const entry = await prisma.calorieEntry.create({
      data: {
        userId: req.userId!,
        name: data.name,
        calories: data.calories,
        proteinG: data.proteinG,
        carbsG: data.carbsG,
        fatG: data.fatG,
        mealType: data.mealType,
        date: data.date ? new Date(data.date) : new Date(),
      },
    });
    res.status(201).json({ entry });
  })
);

router.delete(
  "/:entryId",
  asyncHandler(async (req, res) => {
    const entry = await prisma.calorieEntry.findUnique({ where: { id: req.params.entryId } });
    if (!entry) throw notFound("Entry not found");
    if (entry.userId !== req.userId) throw forbidden("Not your entry");
    await prisma.calorieEntry.delete({ where: { id: entry.id } });
    res.status(204).send();
  })
);

export default router;
