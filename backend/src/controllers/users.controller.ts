import { Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { toPublicUser } from "../utils/serializers";
import { AppError } from "../utils/AppError";
import { calculateBmr, calculateTdee, ageFromDateOfBirth } from "../utils/nutrition";

export const getMe = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user) throw new AppError("User not found", 404);
  res.json({ user: toPublicUser(user) });
});

const updateProfileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  avatarUrl: z.string().url().optional().nullable(),
  dateOfBirth: z.coerce.date().optional(),
  gender: z.enum(["MALE", "FEMALE", "OTHER", "PREFER_NOT_TO_SAY"]).optional(),
  heightCm: z.number().positive().max(300).optional(),
  weightKg: z.number().positive().max(500).optional(),
  goal: z.enum(["LOSE_FAT", "BUILD_MUSCLE", "GAIN_STRENGTH", "IMPROVE_ENDURANCE", "GENERAL_FITNESS", "MAINTAIN"]).optional(),
  experienceLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).optional(),
  activityLevel: z.number().min(1).max(2.5).optional(),
  dailyCalorieGoal: z.number().int().positive().optional(),
});

export const updateMe = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const data = updateProfileSchema.parse(req.body);
  const user = await prisma.user.update({ where: { id: req.userId }, data });
  res.json({ user: toPublicUser(user) });
});

export const getCalorieGoal = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user) throw new AppError("User not found", 404);

  if (user.dailyCalorieGoal) {
    return res.json({ dailyCalorieGoal: user.dailyCalorieGoal, source: "manual" });
  }

  if (!user.weightKg || !user.heightCm || !user.dateOfBirth) {
    return res.json({
      dailyCalorieGoal: null,
      source: "unavailable",
      message: "Add your weight, height, and date of birth in your profile to get a calculated calorie goal.",
    });
  }

  const age = ageFromDateOfBirth(user.dateOfBirth);
  const bmr = calculateBmr({ weightKg: user.weightKg, heightCm: user.heightCm, age, gender: user.gender });
  const tdee = calculateTdee(bmr, user.activityLevel ?? 1.4);

  let goalCalories = tdee;
  if (user.goal === "LOSE_FAT") goalCalories = tdee - 500;
  if (user.goal === "BUILD_MUSCLE" || user.goal === "GAIN_STRENGTH") goalCalories = tdee + 300;

  res.json({ dailyCalorieGoal: Math.max(1200, Math.round(goalCalories)), bmr, tdee, source: "calculated" });
});
