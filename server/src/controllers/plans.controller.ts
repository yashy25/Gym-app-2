import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { HttpError } from '../utils/HttpError';
import { AuthedRequest } from '../middleware/auth';
import { generateInviteCode } from '../utils/inviteCode';

const exerciseSchema = z.object({
  name: z.string().min(1).max(150),
  sets: z.number().int().min(1).max(20),
  reps: z.string().min(1).max(30),
  restSeconds: z.number().int().min(0).max(1200).nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
});

const daySchema = z.object({
  name: z.string().min(1).max(100),
  exercises: z.array(exerciseSchema).min(1),
});

const planSchema = z.object({
  name: z.string().min(1).max(150),
  description: z.string().max(1000).nullable().optional(),
  goal: z.enum(['LOSE_WEIGHT', 'BUILD_MUSCLE', 'MAINTAIN', 'ENDURANCE', 'GENERAL_FITNESS']).nullable().optional(),
  days: z.array(daySchema).min(1),
  isAiGenerated: z.boolean().optional(),
});

const planInclude = {
  days: { include: { exercises: { orderBy: { orderIndex: 'asc' as const } } }, orderBy: { dayIndex: 'asc' as const } },
  members: { include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } } },
  createdBy: { select: { id: true, name: true, email: true, avatarUrl: true } },
};

async function assertMembership(planId: string, userId: string) {
  const member = await prisma.workoutPlanMember.findUnique({
    where: { planId_userId: { planId, userId } },
  });
  if (!member) throw new HttpError(403, 'You do not have access to this plan');
  return member;
}

export async function createPlan(req: AuthedRequest, res: Response) {
  const data = planSchema.parse(req.body);
  const userId = req.userId!;

  let inviteCode = generateInviteCode();
  // extremely unlikely to collide, but guard anyway
  for (let attempts = 0; attempts < 5; attempts++) {
    const clash = await prisma.workoutPlan.findUnique({ where: { inviteCode } });
    if (!clash) break;
    inviteCode = generateInviteCode();
  }

  const plan = await prisma.workoutPlan.create({
    data: {
      name: data.name,
      description: data.description ?? null,
      goal: data.goal ?? null,
      isAiGenerated: data.isAiGenerated ?? false,
      createdById: userId,
      inviteCode,
      members: { create: { userId, role: 'OWNER' } },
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
              restSeconds: ex.restSeconds ?? null,
              notes: ex.notes ?? null,
            })),
          },
        })),
      },
    },
    include: planInclude,
  });

  res.status(201).json({ plan });
}

export async function listPlans(req: AuthedRequest, res: Response) {
  const userId = req.userId!;
  const plans = await prisma.workoutPlan.findMany({
    where: { members: { some: { userId } } },
    include: {
      _count: { select: { members: true, days: true } },
      createdBy: { select: { id: true, name: true } },
    },
    orderBy: { updatedAt: 'desc' },
  });
  res.json({ plans });
}

export async function getPlan(req: AuthedRequest, res: Response) {
  const { id } = req.params;
  await assertMembership(id, req.userId!);
  const plan = await prisma.workoutPlan.findUnique({ where: { id }, include: planInclude });
  if (!plan) throw new HttpError(404, 'Plan not found');
  res.json({ plan });
}

export async function updatePlan(req: AuthedRequest, res: Response) {
  const { id } = req.params;
  const membership = await assertMembership(id, req.userId!);
  if (membership.role !== 'OWNER') throw new HttpError(403, 'Only the plan owner can edit it');

  const data = planSchema.parse(req.body);

  const plan = await prisma.$transaction(async (tx) => {
    await tx.workoutDay.deleteMany({ where: { planId: id } });
    return tx.workoutPlan.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description ?? null,
        goal: data.goal ?? null,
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
                restSeconds: ex.restSeconds ?? null,
                notes: ex.notes ?? null,
              })),
            },
          })),
        },
      },
      include: planInclude,
    });
  });

  res.json({ plan });
}

export async function deletePlan(req: AuthedRequest, res: Response) {
  const { id } = req.params;
  const membership = await assertMembership(id, req.userId!);
  if (membership.role !== 'OWNER') throw new HttpError(403, 'Only the plan owner can delete it');
  await prisma.workoutPlan.delete({ where: { id } });
  res.status(204).send();
}

export async function regenerateInvite(req: AuthedRequest, res: Response) {
  const { id } = req.params;
  const membership = await assertMembership(id, req.userId!);
  if (membership.role !== 'OWNER') throw new HttpError(403, 'Only the plan owner can do that');
  const inviteCode = generateInviteCode();
  const plan = await prisma.workoutPlan.update({ where: { id }, data: { inviteCode } });
  res.json({ inviteCode: plan.inviteCode });
}

const joinSchema = z.object({ inviteCode: z.string().min(4).max(20) });

export async function joinPlan(req: AuthedRequest, res: Response) {
  const { inviteCode } = joinSchema.parse(req.body);
  const userId = req.userId!;

  const plan = await prisma.workoutPlan.findUnique({ where: { inviteCode: inviteCode.toUpperCase() } });
  if (!plan) throw new HttpError(404, 'Invalid invite code');

  const existing = await prisma.workoutPlanMember.findUnique({
    where: { planId_userId: { planId: plan.id, userId } },
  });
  if (existing) throw new HttpError(409, 'You already have access to this plan');

  await prisma.workoutPlanMember.create({ data: { planId: plan.id, userId, role: 'MEMBER' } });
  const fullPlan = await prisma.workoutPlan.findUnique({ where: { id: plan.id }, include: planInclude });
  res.status(201).json({ plan: fullPlan });
}

export async function removeMember(req: AuthedRequest, res: Response) {
  const { id, userId: targetUserId } = req.params;
  const membership = await assertMembership(id, req.userId!);

  const isSelf = targetUserId === req.userId;
  if (!isSelf && membership.role !== 'OWNER') {
    throw new HttpError(403, 'Only the plan owner can remove other members');
  }
  if (isSelf && membership.role === 'OWNER') {
    throw new HttpError(400, 'The owner cannot leave their own plan. Delete it instead.');
  }

  await prisma.workoutPlanMember.delete({
    where: { planId_userId: { planId: id, userId: targetUserId } },
  });
  res.status(204).send();
}
