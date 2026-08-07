import { Router } from "express";
import { body, validationResult } from "express-validator";
import { prisma } from "../config/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../middleware/errorHandler";
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

function validate(req: any) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    throw new ApiError(400, result.array()[0].msg as string);
  }
}

interface DayInput {
  name: string;
  order?: number;
  exercises: {
    name: string;
    muscleGroup?: string;
    sets: number;
    reps: string;
    restSeconds?: number;
    notes?: string;
    order?: number;
  }[];
}

function daysToCreateInput(days: DayInput[] = []) {
  return days.map((day, dayIndex) => ({
    name: day.name,
    order: day.order ?? dayIndex,
    exercises: {
      create: (day.exercises ?? []).map((ex, exIndex) => ({
        name: ex.name,
        muscleGroup: ex.muscleGroup,
        sets: ex.sets,
        reps: ex.reps,
        restSeconds: ex.restSeconds ?? 60,
        notes: ex.notes,
        order: ex.order ?? exIndex,
      })),
    },
  }));
}

async function assertPlanAccess(planId: string, userId: string) {
  const plan = await prisma.workoutPlan.findUnique({
    where: { id: planId },
    include: {
      days: { include: { exercises: { orderBy: { order: "asc" } } }, orderBy: { order: "asc" } },
      shares: true,
      group: { include: { members: true } },
      createdBy: { select: { id: true, name: true, avatarUrl: true } },
    },
  });
  if (!plan) {
    throw new ApiError(404, "Workout plan not found");
  }

  const isOwner = plan.createdById === userId;
  const isDirectShare = plan.shares.some((s) => s.userId === userId);
  const isGroupMember = plan.group?.members.some((m) => m.userId === userId) ?? false;

  if (!isOwner && !isDirectShare && !isGroupMember) {
    throw new ApiError(403, "You do not have access to this workout plan");
  }

  return { plan, isOwner };
}

// Plans owned by, shared with, or visible to the user via a shared group.
router.get(
  "/",
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const plans = await prisma.workoutPlan.findMany({
      where: {
        OR: [
          { createdById: userId },
          { shares: { some: { userId } } },
          { group: { members: { some: { userId } } } },
        ],
      },
      include: {
        createdBy: { select: { id: true, name: true, avatarUrl: true } },
        group: { select: { id: true, name: true } },
        days: { include: { exercises: true } },
        _count: { select: { shares: true } },
      },
      orderBy: { updatedAt: "desc" },
    });
    res.json({ plans });
  })
);

router.post(
  "/",
  body("name").trim().notEmpty().withMessage("Plan name is required"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    validate(req);
    const { name, description, goal, difficulty, groupId, days, isAiGenerated } = req.body as {
      name: string;
      description?: string;
      goal?: string;
      difficulty?: string;
      groupId?: string;
      days?: DayInput[];
      isAiGenerated?: boolean;
    };

    if (groupId) {
      const membership = await prisma.groupMember.findUnique({
        where: { groupId_userId: { groupId, userId: req.userId! } },
      });
      if (!membership) {
        throw new ApiError(403, "You must be a member of the group to create a plan for it");
      }
    }

    const plan = await prisma.workoutPlan.create({
      data: {
        name,
        description,
        goal: goal as any,
        difficulty: difficulty as any,
        groupId,
        isAiGenerated: Boolean(isAiGenerated),
        createdById: req.userId!,
        days: { create: daysToCreateInput(days) },
      },
      include: { days: { include: { exercises: true } } },
    });

    res.status(201).json({ plan });
  })
);

router.get(
  "/:planId",
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { plan } = await assertPlanAccess(req.params.planId, req.userId!);
    res.json({ plan });
  })
);

router.put(
  "/:planId",
  body("name").optional().trim().notEmpty(),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    validate(req);
    const { plan, isOwner } = await assertPlanAccess(req.params.planId, req.userId!);
    if (!isOwner) {
      throw new ApiError(403, "Only the plan creator can edit it");
    }

    const { name, description, goal, difficulty, days } = req.body as {
      name?: string;
      description?: string;
      goal?: string;
      difficulty?: string;
      days?: DayInput[];
    };

    if (days) {
      await prisma.workoutDay.deleteMany({ where: { planId: plan.id } });
    }

    const updated = await prisma.workoutPlan.update({
      where: { id: plan.id },
      data: {
        name,
        description,
        goal: goal as any,
        difficulty: difficulty as any,
        ...(days ? { days: { create: daysToCreateInput(days) } } : {}),
      },
      include: { days: { include: { exercises: true } } },
    });

    res.json({ plan: updated });
  })
);

router.delete(
  "/:planId",
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { plan, isOwner } = await assertPlanAccess(req.params.planId, req.userId!);
    if (!isOwner) {
      throw new ApiError(403, "Only the plan creator can delete it");
    }
    await prisma.workoutPlan.delete({ where: { id: plan.id } });
    res.status(204).send();
  })
);

// Share a plan directly with a training partner by email.
router.post(
  "/:planId/share",
  body("email").isEmail().withMessage("A valid email is required"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    validate(req);
    const { plan, isOwner } = await assertPlanAccess(req.params.planId, req.userId!);
    if (!isOwner) {
      throw new ApiError(403, "Only the plan creator can share it");
    }

    const { email } = req.body as { email: string };
    const target = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!target) {
      throw new ApiError(404, "No user found with that email");
    }

    const share = await prisma.planShare.upsert({
      where: { planId_userId: { planId: plan.id, userId: target.id } },
      update: {},
      create: { planId: plan.id, userId: target.id },
    });

    res.status(201).json({ share });
  })
);

export default router;
