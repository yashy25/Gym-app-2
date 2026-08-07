import { Router } from "express";
import { body, validationResult } from "express-validator";
import { prisma } from "../config/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../middleware/errorHandler";
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";
import { generateWorkoutPlan } from "../services/aiService";

const router = Router();
router.use(requireAuth);

function validate(req: any) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    throw new ApiError(400, result.array()[0].msg as string);
  }
}

router.post(
  "/generate-plan",
  body("goal").notEmpty().withMessage("Goal is required"),
  body("experienceLevel").notEmpty().withMessage("Experience level is required"),
  body("age").isInt({ min: 10, max: 100 }).withMessage("A valid age is required"),
  body("weightKg").isFloat({ min: 20, max: 400 }).withMessage("A valid weight is required"),
  body("heightCm").isFloat({ min: 100, max: 250 }).withMessage("A valid height is required"),
  body("daysPerWeek").isInt({ min: 1, max: 7 }).withMessage("Days per week must be between 1 and 7"),
  body("equipment").notEmpty().withMessage("Equipment availability is required"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    validate(req);
    const {
      goal,
      experienceLevel,
      age,
      sex,
      weightKg,
      heightCm,
      daysPerWeek,
      equipment,
      injuries,
      notes,
      saveAsPlan,
    } = req.body as {
      goal: string;
      experienceLevel: string;
      age: number;
      sex?: string;
      weightKg: number;
      heightCm: number;
      daysPerWeek: number;
      equipment: string;
      injuries?: string;
      notes?: string;
      saveAsPlan?: boolean;
    };

    const generated = await generateWorkoutPlan({
      goal,
      experienceLevel,
      age,
      sex: sex ?? "UNSPECIFIED",
      weightKg,
      heightCm,
      daysPerWeek,
      equipment,
      injuries,
      notes,
    });

    let planId: string | undefined;
    if (saveAsPlan) {
      const plan = await prisma.workoutPlan.create({
        data: {
          name: generated.name,
          description: generated.description,
          createdById: req.userId!,
          isAiGenerated: true,
          goal: goal as any,
          difficulty: experienceLevel as any,
          days: {
            create: generated.days.map((day, dayIndex) => ({
              name: day.name,
              order: dayIndex,
              exercises: {
                create: day.exercises.map((ex, exIndex) => ({
                  name: ex.name,
                  muscleGroup: ex.muscleGroup,
                  sets: ex.sets,
                  reps: ex.reps,
                  restSeconds: ex.restSeconds ?? 60,
                  notes: ex.notes,
                  order: exIndex,
                })),
              },
            })),
          },
        },
      });
      planId = plan.id;
    }

    const questionnaire = await prisma.aIQuestionnaire.create({
      data: {
        userId: req.userId!,
        goal: goal as any,
        experienceLevel: experienceLevel as any,
        age,
        sex: (sex as any) ?? "UNSPECIFIED",
        weightKg,
        heightCm,
        daysPerWeek,
        equipment,
        injuries,
        notes,
        generatedPlanId: planId,
      },
    });

    res.status(201).json({ plan: generated, planId, questionnaireId: questionnaire.id });
  })
);

router.get(
  "/history",
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const history = await prisma.aIQuestionnaire.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    res.json({ history });
  })
);

export default router;
