import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { generateWorkoutPlan } from "../services/aiWorkoutService";

const router = Router();
router.use(requireAuth);

const questionnaireSchema = z.object({
  goal: z.enum(["LOSE_FAT", "BUILD_MUSCLE", "MAINTAIN", "IMPROVE_ENDURANCE", "GENERAL_HEALTH", "STRENGTH"]),
  experience: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  daysPerWeek: z.number().int().min(1).max(7),
  sessionLength: z.number().int().min(15).max(180),
  equipment: z.string().min(1).max(300),
  injuries: z.string().max(500).optional(),
  age: z.number().int().positive().max(120).optional(),
  weightKg: z.number().positive().optional(),
  heightCm: z.number().positive().optional(),
  sex: z.enum(["MALE", "FEMALE", "OTHER", "UNSPECIFIED"]).optional(),
  saveAsPlan: z.boolean().optional(),
  groupId: z.string().optional(),
});

const GOAL_LABELS: Record<string, string> = {
  LOSE_FAT: "lose fat",
  BUILD_MUSCLE: "build muscle",
  MAINTAIN: "maintain current fitness",
  IMPROVE_ENDURANCE: "improve cardiovascular endurance",
  GENERAL_HEALTH: "general health and fitness",
  STRENGTH: "increase strength",
};

router.post("/generate-workout", async (req: AuthedRequest, res: Response) => {
  const input = questionnaireSchema.parse(req.body);

  const generated = await generateWorkoutPlan({
    goal: GOAL_LABELS[input.goal] ?? input.goal,
    experience: input.experience.toLowerCase(),
    daysPerWeek: input.daysPerWeek,
    sessionLength: input.sessionLength,
    equipment: input.equipment,
    injuries: input.injuries,
    age: input.age,
    weightKg: input.weightKg,
    heightCm: input.heightCm,
    sex: input.sex,
  });

  await prisma.aiQuestionnaire.create({
    data: {
      userId: req.userId!,
      goal: input.goal,
      experience: input.experience,
      daysPerWeek: input.daysPerWeek,
      sessionLength: input.sessionLength,
      equipment: input.equipment,
      injuries: input.injuries,
      age: input.age,
      weightKg: input.weightKg,
      heightCm: input.heightCm,
      sex: input.sex,
      rawResponse: JSON.stringify(generated),
    },
  });

  if (input.saveAsPlan) {
    const plan = await prisma.workoutPlan.create({
      data: {
        name: generated.planName,
        description: generated.summary,
        createdById: req.userId!,
        groupId: input.groupId,
        isAiGenerated: true,
        aiRationale: generated.summary,
        days: {
          create: generated.days.map((day, dayOrder) => ({
            name: day.name,
            notes: day.notes,
            dayOrder,
            exercises: {
              create: day.exercises.map((ex, exerciseOrder) => ({
                name: ex.name,
                muscleGroup: ex.muscleGroup,
                sets: ex.sets,
                reps: ex.reps,
                restSeconds: ex.restSeconds,
                notes: ex.notes,
                exerciseOrder,
              })),
            },
          })),
        },
      },
      include: { days: { include: { exercises: true }, orderBy: { dayOrder: "asc" } } },
    });
    return res.status(201).json({ plan, generated });
  }

  res.json({ generated });
});

export default router;
