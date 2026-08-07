import { Router } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { asyncHandler } from "../middleware/errorHandler";
import { requireAuth } from "../middleware/auth";
import { generatePlan, Questionnaire } from "../services/ai.service";

const router = Router();
router.use(requireAuth);

const questionnaireSchema = z.object({
  goal: z.enum(["lose_weight", "build_muscle", "endurance", "general_fitness", "strength"]),
  age: z.number().int().min(10).max(100),
  sex: z.enum(["male", "female", "other"]),
  weightKg: z.number().min(20).max(400),
  heightCm: z.number().min(100).max(260).optional(),
  experienceLevel: z.enum(["beginner", "intermediate", "advanced"]),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active", "very_active"]),
  equipment: z.enum(["full_gym", "home_basic", "bodyweight_only"]),
  daysPerWeek: z.number().int().min(1).max(7),
  injuriesOrNotes: z.string().max(500).optional(),
  save: z.boolean().optional(),
});

router.post(
  "/generate-plan",
  asyncHandler(async (req, res) => {
    const data = questionnaireSchema.parse(req.body);
    const userId = req.userId!;

    const plan = await generatePlan(data as Questionnaire);

    if (!data.save) {
      return res.json({ plan, saved: false });
    }

    const saved = await prisma.workoutPlan.create({
      data: {
        title: plan.title,
        description: plan.description,
        goal: plan.goal,
        daysPerWeek: plan.daysPerWeek,
        difficulty: plan.difficulty,
        isAiGenerated: true,
        ownerId: userId,
        days: {
          create: plan.days.map((d) => ({
            dayOfWeek: d.dayOfWeek,
            label: d.label,
            order: d.order,
            exercises: {
              create: d.exercises.map((e) => ({
                name: e.name,
                muscleGroup: e.muscleGroup,
                sets: e.sets,
                reps: e.reps,
                restSeconds: e.restSeconds,
                notes: e.notes,
                order: e.order,
              })),
            },
          })),
        },
      },
      include: { days: { include: { exercises: true } } },
    });

    res.status(201).json({ plan: saved, saved: true, aiNotes: plan.aiNotes, source: plan.source });
  })
);

export default router;
