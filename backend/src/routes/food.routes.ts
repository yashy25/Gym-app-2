import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";

const router = Router();
router.use(requireAuth);

router.get("/", async (req: AuthedRequest, res: Response) => {
  const { date } = req.query as { date?: string };
  const day = date ? new Date(date) : new Date();
  const start = new Date(day);
  start.setHours(0, 0, 0, 0);
  const end = new Date(day);
  end.setHours(23, 59, 59, 999);

  const entries = await prisma.foodEntry.findMany({
    where: { userId: req.userId, date: { gte: start, lte: end } },
    orderBy: { createdAt: "asc" },
  });

  const totals = entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      proteinG: acc.proteinG + (e.proteinG ?? 0),
      carbsG: acc.carbsG + (e.carbsG ?? 0),
      fatG: acc.fatG + (e.fatG ?? 0),
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );

  res.json({ entries, totals });
});

const createEntrySchema = z.object({
  date: z.string().datetime(),
  mealType: z.enum(["BREAKFAST", "LUNCH", "DINNER", "SNACK"]),
  name: z.string().min(1).max(150),
  calories: z.number().int().nonnegative(),
  proteinG: z.number().nonnegative().optional(),
  carbsG: z.number().nonnegative().optional(),
  fatG: z.number().nonnegative().optional(),
});

router.post("/", async (req: AuthedRequest, res: Response) => {
  const data = createEntrySchema.parse(req.body);
  const entry = await prisma.foodEntry.create({
    data: { ...data, date: new Date(data.date), userId: req.userId! },
  });
  res.status(201).json({ entry });
});

router.delete("/:entryId", async (req: AuthedRequest, res: Response) => {
  const entry = await prisma.foodEntry.findUnique({ where: { id: req.params.entryId } });
  if (!entry || entry.userId !== req.userId) {
    throw new ApiError(404, "Food entry not found");
  }
  await prisma.foodEntry.delete({ where: { id: entry.id } });
  res.status(204).send();
});

export default router;
