import { Response } from "express";
import { prisma } from "../config/prisma";
import { AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { aiIntakeSchema } from "../utils/validation.ai";
import { generateWorkoutPlan } from "../services/aiWorkout.service";

export const generatePlan = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const intake = aiIntakeSchema.parse(req.body);

  const generated = await generateWorkoutPlan(intake);

  const plan = await prisma.workoutPlan.create({
    data: {
      name: generated.name,
      description: generated.description,
      goal: intake.goal,
      difficulty: intake.experienceLevel,
      isAiGenerated: true,
      createdById: req.userId!,
      days: {
        create: generated.days.map((day) => ({
          name: day.name,
          order: day.order,
          exercises: {
            create: day.exercises.map((ex) => ({
              exerciseId: ex.exerciseId,
              order: ex.order,
              sets: ex.sets,
              reps: ex.reps,
              restSeconds: ex.restSeconds,
              notes: ex.notes,
            })),
          },
        })),
      },
    },
    include: { days: { include: { exercises: { include: { exercise: true } } } } },
  });

  await prisma.aiIntake.create({
    data: {
      userId: req.userId!,
      goal: intake.goal,
      experienceLevel: intake.experienceLevel,
      age: intake.age,
      weightKg: intake.weightKg,
      heightCm: intake.heightCm,
      gender: intake.gender,
      daysPerWeek: intake.daysPerWeek,
      equipment: intake.equipment,
      injuries: intake.injuries,
      notes: intake.notes,
      resultPlanId: plan.id,
    },
  });

  res.status(201).json({ plan, generatedBy: generated.source });
});

export const listMyIntakes = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const intakes = await prisma.aiIntake.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  res.json({ intakes });
});
