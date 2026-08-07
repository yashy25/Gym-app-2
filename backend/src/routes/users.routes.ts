import { Router } from "express";
import { z } from "zod";
import { User } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { requireAuth } from "../middleware/auth";
import { calculateDailyCalorieTarget } from "../utils/calorieMath";

const router = Router();

export function toPublicUser(user: User) {
  const { passwordHash, ...rest } = user;
  return rest;
}

router.use(requireAuth);

const updateProfileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  age: z.number().int().min(10).max(100).optional(),
  sex: z.enum(["MALE", "FEMALE", "OTHER"]).optional(),
  heightCm: z.number().min(50).max(260).optional(),
  weightKg: z.number().min(20).max(400).optional(),
  activityLevel: z
    .enum(["SEDENTARY", "LIGHTLY_ACTIVE", "MODERATELY_ACTIVE", "VERY_ACTIVE", "EXTREMELY_ACTIVE"])
    .optional(),
  fitnessGoal: z
    .enum(["LOSE_FAT", "BUILD_MUSCLE", "MAINTAIN", "IMPROVE_ENDURANCE", "GENERAL_HEALTH"])
    .optional(),
  experienceLevel: z.string().max(50).optional(),
  equipmentAccess: z.string().max(200).optional(),
});

router.patch(
  "/me",
  asyncHandler(async (req, res) => {
    const data = updateProfileSchema.parse(req.body);
    const user = await prisma.user.update({ where: { id: req.userId }, data });

    // Recompute daily calorie target whenever we have enough data.
    if (user.age && user.sex && user.heightCm && user.weightKg && user.activityLevel && user.fitnessGoal) {
      const dailyCalorieTarget = calculateDailyCalorieTarget({
        age: user.age,
        sex: user.sex,
        heightCm: user.heightCm,
        weightKg: user.weightKg,
        activityLevel: user.activityLevel,
        fitnessGoal: user.fitnessGoal,
      });
      const updated = await prisma.user.update({
        where: { id: user.id },
        data: { dailyCalorieTarget },
      });
      return res.json({ user: toPublicUser(updated) });
    }

    res.json({ user: toPublicUser(user) });
  })
);

router.get(
  "/me/stats",
  asyncHandler(async (req, res) => {
    const userId = req.userId!;

    const logs = await prisma.workoutLog.findMany({
      where: { userId },
      orderBy: { date: "desc" },
      take: 90,
    });

    // Compute current streak of consecutive days with at least one workout log.
    const daySet = new Set(logs.map((l) => l.date.toISOString().slice(0, 10)));
    let streak = 0;
    const cursor = new Date();
    for (;;) {
      const key = cursor.toISOString().slice(0, 10);
      if (daySet.has(key)) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }

    const totalWorkouts = await prisma.workoutLog.count({ where: { userId } });

    res.json({ currentStreak: streak, totalWorkouts, recentLogs: logs.slice(0, 10) });
  })
);

export default router;
