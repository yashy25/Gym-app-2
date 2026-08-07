import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { calculateBmr, calculateTdee, ageFromDateOfBirth } from "../utils/calories";

const router = Router();
router.use(requireAuth);

const updateProfileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  dateOfBirth: z.string().datetime().optional(),
  sex: z.enum(["MALE", "FEMALE", "OTHER", "UNSPECIFIED"]).optional(),
  heightCm: z.number().positive().optional(),
  weightKg: z.number().positive().optional(),
  activityLevel: z.enum(["SEDENTARY", "LIGHT", "MODERATE", "ACTIVE", "VERY_ACTIVE"]).optional(),
  goal: z
    .enum(["LOSE_FAT", "BUILD_MUSCLE", "MAINTAIN", "IMPROVE_ENDURANCE", "GENERAL_HEALTH", "STRENGTH"])
    .optional(),
  experienceLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).optional(),
  dailyCalorieGoal: z.number().int().positive().optional(),
});

router.patch("/me", async (req: AuthedRequest, res: Response) => {
  const data = updateProfileSchema.parse(req.body);
  const user = await prisma.user.update({
    where: { id: req.userId },
    data: {
      ...data,
      dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
    },
  });
  const { passwordHash, ...publicUser } = user;
  res.json({ user: publicUser });
});

router.get("/me/calorie-summary", async (req: AuthedRequest, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user || !user.weightKg || !user.heightCm || !user.dateOfBirth) {
    return res.json({ bmr: null, tdee: null, reason: "Complete your profile to see estimates" });
  }

  const age = ageFromDateOfBirth(user.dateOfBirth);
  const bmr = calculateBmr({ sex: user.sex, weightKg: user.weightKg, heightCm: user.heightCm, age });
  const tdee = calculateTdee(bmr, user.activityLevel);

  res.json({ bmr: Math.round(bmr), tdee, goal: user.dailyCalorieGoal ?? tdee });
});

export default router;
