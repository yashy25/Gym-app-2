import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";

const router = Router();
router.use(requireAuth);

async function assertPlanAccess(planId: string, userId: string) {
  const plan = await prisma.workoutPlan.findUnique({
    where: { id: planId },
    include: { group: { include: { members: true } }, days: { include: { exercises: true }, orderBy: { dayOrder: "asc" } } },
  });
  if (!plan) throw new ApiError(404, "Workout plan not found");

  const isOwner = plan.createdById === userId;
  const isGroupMember = plan.group?.members.some((m) => m.userId === userId);
  if (!isOwner && !isGroupMember) {
    throw new ApiError(403, "You do not have access to this plan");
  }
  return plan;
}

router.get("/", async (req: AuthedRequest, res: Response) => {
  const plans = await prisma.workoutPlan.findMany({
    where: {
      OR: [
        { createdById: req.userId },
        { group: { members: { some: { userId: req.userId } } } },
      ],
    },
    include: {
      createdBy: { select: { id: true, name: true, avatarUrl: true } },
      group: { select: { id: true, name: true } },
      days: { include: { exercises: true }, orderBy: { dayOrder: "asc" } },
    },
    orderBy: { updatedAt: "desc" },
  });
  res.json({ plans });
});

const exerciseSchema = z.object({
  name: z.string().min(1),
  muscleGroup: z.string().optional(),
  sets: z.number().int().positive(),
  reps: z.string().min(1),
  restSeconds: z.number().int().nonnegative().optional(),
  notes: z.string().optional(),
});

const daySchema = z.object({
  name: z.string().min(1),
  notes: z.string().optional(),
  exercises: z.array(exerciseSchema).default([]),
});

const createPlanSchema = z.object({
  name: z.string().min(1).max(150),
  description: z.string().max(1000).optional(),
  groupId: z.string().optional(),
  days: z.array(daySchema).default([]),
  isAiGenerated: z.boolean().optional(),
  aiRationale: z.string().optional(),
});

router.post("/", async (req: AuthedRequest, res: Response) => {
  const data = createPlanSchema.parse(req.body);

  if (data.groupId) {
    const membership = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId: data.groupId, userId: req.userId! } },
    });
    if (!membership) throw new ApiError(403, "You are not a member of that group");
  }

  const plan = await prisma.workoutPlan.create({
    data: {
      name: data.name,
      description: data.description,
      groupId: data.groupId,
      createdById: req.userId!,
      isAiGenerated: data.isAiGenerated ?? false,
      aiRationale: data.aiRationale,
      days: {
        create: data.days.map((day, dayOrder) => ({
          name: day.name,
          notes: day.notes,
          dayOrder,
          exercises: {
            create: day.exercises.map((ex, exerciseOrder) => ({ ...ex, exerciseOrder })),
          },
        })),
      },
    },
    include: { days: { include: { exercises: true }, orderBy: { dayOrder: "asc" } } },
  });

  res.status(201).json({ plan });
});

router.get("/:planId", async (req: AuthedRequest, res: Response) => {
  const plan = await assertPlanAccess(req.params.planId, req.userId!);
  res.json({ plan });
});

const updatePlanSchema = z.object({
  name: z.string().min(1).max(150).optional(),
  description: z.string().max(1000).optional(),
  days: z.array(daySchema).optional(),
});

router.put("/:planId", async (req: AuthedRequest, res: Response) => {
  await assertPlanAccess(req.params.planId, req.userId!);
  const data = updatePlanSchema.parse(req.body);

  const updateData: Record<string, unknown> = {
    name: data.name,
    description: data.description,
  };

  if (data.days) {
    // Replace day/exercise tree wholesale for simplicity of collaborative edits.
    await prisma.workoutPlanDay.deleteMany({ where: { planId: req.params.planId } });
    updateData.days = {
      create: data.days.map((day, dayOrder) => ({
        name: day.name,
        notes: day.notes,
        dayOrder,
        exercises: {
          create: day.exercises.map((ex, exerciseOrder) => ({ ...ex, exerciseOrder })),
        },
      })),
    };
  }

  const plan = await prisma.workoutPlan.update({
    where: { id: req.params.planId },
    data: updateData,
    include: { days: { include: { exercises: true }, orderBy: { dayOrder: "asc" } } },
  });

  res.json({ plan });
});

router.delete("/:planId", async (req: AuthedRequest, res: Response) => {
  const plan = await assertPlanAccess(req.params.planId, req.userId!);
  if (plan.createdById !== req.userId) {
    throw new ApiError(403, "Only the plan creator can delete it");
  }
  await prisma.workoutPlan.delete({ where: { id: req.params.planId } });
  res.status(204).send();
});

router.post("/:planId/share", async (req: AuthedRequest, res: Response) => {
  const shareSchema = z.object({ groupId: z.string() });
  const { groupId } = shareSchema.parse(req.body);
  const plan = await assertPlanAccess(req.params.planId, req.userId!);
  if (plan.createdById !== req.userId) {
    throw new ApiError(403, "Only the plan creator can share it");
  }
  const membership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId: req.userId! } },
  });
  if (!membership) throw new ApiError(403, "You are not a member of that group");

  const updated = await prisma.workoutPlan.update({
    where: { id: plan.id },
    data: { groupId },
  });
  res.json({ plan: updated });
});

export default router;
