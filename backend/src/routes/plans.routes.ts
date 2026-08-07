import { Router } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { asyncHandler, ApiError } from "../middleware/errorHandler";
import { requireAuth } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

const planInclude = {
  days: { include: { exercises: { orderBy: { order: "asc" as const } } }, orderBy: { order: "asc" as const } },
  members: { include: { user: true } },
  owner: true,
  group: true,
};

async function assertAccess(planId: string, userId: string, requireOwner = false) {
  const plan = await prisma.workoutPlan.findUnique({
    where: { id: planId },
    include: { members: true, group: { include: { members: true } } },
  });
  if (!plan) throw new ApiError(404, "Workout plan not found");

  const isOwner = plan.ownerId === userId;
  const isMember = plan.members.some((m) => m.userId === userId);
  const isGroupMember = plan.group?.members.some((m) => m.userId === userId) ?? false;

  if (requireOwner && !isOwner) {
    throw new ApiError(403, "Only the plan owner can do this");
  }
  if (!isOwner && !isMember && !isGroupMember) {
    throw new ApiError(403, "You don't have access to this plan");
  }
  return plan;
}

function shapePlan(plan: any) {
  return {
    ...plan,
    owner: plan.owner ? { id: plan.owner.id, name: plan.owner.name, avatarUrl: plan.owner.avatarUrl } : undefined,
    members: plan.members?.map((m: any) => ({
      ...m,
      user: m.user ? { id: m.user.id, name: m.user.name, avatarUrl: m.user.avatarUrl, email: m.user.email } : undefined,
    })),
  };
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const userId = req.userId!;
    const plans = await prisma.workoutPlan.findMany({
      where: {
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } },
          { group: { members: { some: { userId } } } },
        ],
      },
      include: planInclude,
      orderBy: { updatedAt: "desc" },
    });
    res.json({ plans: plans.map(shapePlan) });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    await assertAccess(req.params.id, req.userId!);
    const plan = await prisma.workoutPlan.findUnique({ where: { id: req.params.id }, include: planInclude });
    res.json({ plan: shapePlan(plan) });
  })
);

const exerciseSchema = z.object({
  name: z.string().min(1).max(150),
  muscleGroup: z.string().max(60).optional(),
  sets: z.number().int().min(1).max(20),
  reps: z.string().min(1).max(30),
  restSeconds: z.number().int().min(0).max(900).optional(),
  notes: z.string().max(500).optional(),
  order: z.number().int().min(0).default(0),
});

const daySchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  label: z.string().min(1).max(100),
  order: z.number().int().min(0).default(0),
  exercises: z.array(exerciseSchema).default([]),
});

const createPlanSchema = z.object({
  title: z.string().min(1).max(150),
  description: z.string().max(1000).optional(),
  goal: z.string().max(60).optional(),
  daysPerWeek: z.number().int().min(1).max(7).optional(),
  difficulty: z.string().max(30).optional(),
  isAiGenerated: z.boolean().optional(),
  groupId: z.string().optional(),
  days: z.array(daySchema).default([]),
});

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = createPlanSchema.parse(req.body);
    const userId = req.userId!;

    if (data.groupId) {
      const membership = await prisma.groupMember.findUnique({
        where: { groupId_userId: { groupId: data.groupId, userId } },
      });
      if (!membership) throw new ApiError(403, "You're not a member of that group");
    }

    const plan = await prisma.workoutPlan.create({
      data: {
        title: data.title,
        description: data.description,
        goal: data.goal,
        daysPerWeek: data.daysPerWeek,
        difficulty: data.difficulty,
        isAiGenerated: data.isAiGenerated ?? false,
        ownerId: userId,
        groupId: data.groupId,
        days: {
          create: data.days.map((d) => ({
            dayOfWeek: d.dayOfWeek,
            label: d.label,
            order: d.order,
            exercises: { create: d.exercises.map((e) => ({ ...e })) },
          })),
        },
      },
      include: planInclude,
    });

    res.status(201).json({ plan: shapePlan(plan) });
  })
);

const updatePlanSchema = z.object({
  title: z.string().min(1).max(150).optional(),
  description: z.string().max(1000).optional(),
  goal: z.string().max(60).optional(),
  daysPerWeek: z.number().int().min(1).max(7).optional(),
  difficulty: z.string().max(30).optional(),
});

router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    // Owners and collaborators (not viewers) may edit metadata.
    const plan = await assertAccess(req.params.id, req.userId!);
    const isViewerOnly =
      plan.ownerId !== req.userId &&
      (await prisma.planMember.findUnique({
        where: { planId_userId: { planId: plan.id, userId: req.userId! } },
      }))?.role === "viewer";
    if (isViewerOnly) throw new ApiError(403, "Viewers can't edit this plan");

    const data = updatePlanSchema.parse(req.body);
    const updated = await prisma.workoutPlan.update({
      where: { id: req.params.id },
      data,
      include: planInclude,
    });
    res.json({ plan: shapePlan(updated) });
  })
);

// Replace the full days/exercises tree for a plan - simplest reliable way
// to support collaborative editing from the frontend.
const replaceDaysSchema = z.object({ days: z.array(daySchema) });

router.put(
  "/:id/days",
  asyncHandler(async (req, res) => {
    const plan = await assertAccess(req.params.id, req.userId!);
    const isViewerOnly =
      plan.ownerId !== req.userId &&
      (await prisma.planMember.findUnique({
        where: { planId_userId: { planId: plan.id, userId: req.userId! } },
      }))?.role === "viewer";
    if (isViewerOnly) throw new ApiError(403, "Viewers can't edit this plan");

    const { days } = replaceDaysSchema.parse(req.body);

    await prisma.$transaction(async (tx) => {
      await tx.workoutDay.deleteMany({ where: { planId: plan.id } });
      for (const d of days) {
        await tx.workoutDay.create({
          data: {
            planId: plan.id,
            dayOfWeek: d.dayOfWeek,
            label: d.label,
            order: d.order,
            exercises: { create: d.exercises.map((e) => ({ ...e })) },
          },
        });
      }
      await tx.workoutPlan.update({ where: { id: plan.id }, data: { updatedAt: new Date() } });
    });

    const updated = await prisma.workoutPlan.findUnique({ where: { id: plan.id }, include: planInclude });
    res.json({ plan: shapePlan(updated) });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await assertAccess(req.params.id, req.userId!, true);
    await prisma.workoutPlan.delete({ where: { id: req.params.id } });
    res.status(204).send();
  })
);

const shareSchema = z.object({
  userId: z.string().optional(),
  email: z.string().email().optional(),
  role: z.enum(["collaborator", "viewer"]).default("collaborator"),
});

router.post(
  "/:id/share",
  asyncHandler(async (req, res) => {
    const plan = await assertAccess(req.params.id, req.userId!, true);
    const { userId, email, role } = shareSchema.parse(req.body);

    let targetId = userId;
    if (!targetId && email) {
      const target = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
      if (!target) throw new ApiError(404, "No account found with that email");
      targetId = target.id;
    }
    if (!targetId) throw new ApiError(400, "Provide a userId or email to share with");
    if (targetId === plan.ownerId) throw new ApiError(400, "The owner already has full access");

    const member = await prisma.planMember.upsert({
      where: { planId_userId: { planId: plan.id, userId: targetId } },
      update: { role },
      create: { planId: plan.id, userId: targetId, role },
    });

    res.status(201).json({ member });
  })
);

router.delete(
  "/:id/share/:userId",
  asyncHandler(async (req, res) => {
    await assertAccess(req.params.id, req.userId!, true);
    await prisma.planMember.deleteMany({ where: { planId: req.params.id, userId: req.params.userId } });
    res.status(204).send();
  })
);

export default router;
