import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { requireAuth } from "../middleware/auth";
import { forbidden, notFound } from "../utils/httpError";
import { generateWorkoutPlan } from "../services/anthropic.service";

const router = Router();
router.use(requireAuth);

const exerciseSchema = z.object({
  name: z.string().min(1),
  sets: z.number().int().min(1).max(20),
  reps: z.string().min(1).max(30),
  restSeconds: z.number().int().min(0).max(900).optional(),
  notes: z.string().max(500).optional(),
});

const daySchema = z.object({
  name: z.string().min(1),
  exercises: z.array(exerciseSchema).min(1),
});

const createPlanSchema = z.object({
  name: z.string().min(1).max(150),
  description: z.string().max(1000).optional(),
  groupId: z.string().optional(),
  goal: z.string().max(100).optional(),
  difficulty: z.string().max(50).optional(),
  daysPerWeek: z.number().int().min(1).max(7).optional(),
  days: z.array(daySchema).min(1),
});

async function assertGroupMemberIfProvided(groupId: string | undefined, userId: string) {
  if (!groupId) return;
  const membership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId } },
  });
  if (!membership) throw forbidden("You are not a member of this group");
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const groupId = typeof req.query.groupId === "string" ? req.query.groupId : undefined;

    const plans = await prisma.workoutPlan.findMany({
      where: groupId
        ? { groupId }
        : {
            OR: [
              { createdById: req.userId },
              { group: { members: { some: { userId: req.userId } } } },
            ],
          },
      include: {
        days: { include: { exercises: { orderBy: { orderIndex: "asc" } } }, orderBy: { dayIndex: "asc" } },
        createdBy: { select: { id: true, name: true, avatarUrl: true } },
        group: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ plans });
  })
);

router.get(
  "/:planId",
  asyncHandler(async (req, res) => {
    const plan = await prisma.workoutPlan.findUnique({
      where: { id: req.params.planId },
      include: {
        days: { include: { exercises: { orderBy: { orderIndex: "asc" } } }, orderBy: { dayIndex: "asc" } },
        createdBy: { select: { id: true, name: true, avatarUrl: true } },
        group: { select: { id: true, name: true } },
      },
    });
    if (!plan) throw notFound("Workout plan not found");
    res.json({ plan });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = createPlanSchema.parse(req.body);
    await assertGroupMemberIfProvided(data.groupId, req.userId!);

    const plan = await prisma.workoutPlan.create({
      data: {
        name: data.name,
        description: data.description,
        createdById: req.userId!,
        groupId: data.groupId,
        goal: data.goal,
        difficulty: data.difficulty,
        daysPerWeek: data.daysPerWeek ?? data.days.length,
        source: "MANUAL",
        days: {
          create: data.days.map((day, dayIndex) => ({
            dayIndex,
            name: day.name,
            exercises: {
              create: day.exercises.map((ex, orderIndex) => ({
                orderIndex,
                name: ex.name,
                sets: ex.sets,
                reps: ex.reps,
                restSeconds: ex.restSeconds ?? 60,
                notes: ex.notes,
              })),
            },
          })),
        },
      },
      include: { days: { include: { exercises: true } } },
    });

    res.status(201).json({ plan });
  })
);

router.delete(
  "/:planId",
  asyncHandler(async (req, res) => {
    const plan = await prisma.workoutPlan.findUnique({ where: { id: req.params.planId } });
    if (!plan) throw notFound("Workout plan not found");
    if (plan.createdById !== req.userId) throw forbidden("Only the creator can delete this plan");
    await prisma.workoutPlan.delete({ where: { id: plan.id } });
    res.status(204).send();
  })
);

const aiGenerateSchema = z.object({
  fitnessGoal: z.string().min(1),
  experienceLevel: z.string().min(1),
  activityLevel: z.string().min(1),
  daysPerWeek: z.number().int().min(1).max(7),
  equipmentAccess: z.string().min(1),
  injuriesOrLimitations: z.string().max(500).optional(),
  sessionLengthMinutes: z.number().int().min(15).max(180).optional(),
  saveAsPlan: z.boolean().optional(),
  groupId: z.string().optional(),
});

router.post(
  "/ai-generate",
  asyncHandler(async (req, res) => {
    const data = aiGenerateSchema.parse(req.body);
    await assertGroupMemberIfProvided(data.groupId, req.userId!);

    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) throw notFound("User not found");

    const aiPlan = await generateWorkoutPlan({
      age: user.age ?? 30,
      sex: user.sex ?? "OTHER",
      weightKg: user.weightKg ?? 75,
      heightCm: user.heightCm ?? 175,
      fitnessGoal: data.fitnessGoal,
      experienceLevel: data.experienceLevel,
      activityLevel: data.activityLevel,
      daysPerWeek: data.daysPerWeek,
      equipmentAccess: data.equipmentAccess,
      injuriesOrLimitations: data.injuriesOrLimitations,
      sessionLengthMinutes: data.sessionLengthMinutes,
    });

    if (!data.saveAsPlan) {
      return res.json({ plan: aiPlan });
    }

    const savedPlan = await prisma.workoutPlan.create({
      data: {
        name: aiPlan.planName,
        description: aiPlan.summary,
        createdById: req.userId!,
        groupId: data.groupId,
        goal: data.fitnessGoal,
        difficulty: data.experienceLevel,
        daysPerWeek: data.daysPerWeek,
        source: "AI_GENERATED",
        days: {
          create: aiPlan.days.map((day, dayIndex) => ({
            dayIndex,
            name: day.name,
            exercises: {
              create: day.exercises.map((ex, orderIndex) => ({
                orderIndex,
                name: ex.name,
                sets: ex.sets,
                reps: ex.reps,
                restSeconds: ex.restSeconds,
                notes: ex.notes,
              })),
            },
          })),
        },
      },
      include: { days: { include: { exercises: true } } },
    });

    res.status(201).json({ plan: savedPlan });
  })
);

export default router;
