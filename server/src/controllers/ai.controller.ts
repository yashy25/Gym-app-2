import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthedRequest } from '../middleware/auth';
import { generateWorkoutPlan } from '../services/aiWorkout.service';
import { generateInviteCode } from '../utils/inviteCode';

const requestSchema = z.object({
  goal: z.enum(['LOSE_WEIGHT', 'BUILD_MUSCLE', 'MAINTAIN', 'ENDURANCE', 'GENERAL_FITNESS']),
  experienceLevel: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  daysPerWeek: z.number().int().min(1).max(7),
  equipment: z.array(z.string()).default([]),
  injuries: z.string().max(500).nullable().optional(),
  age: z.number().int().min(10).max(120).nullable().optional(),
  weightKg: z.number().positive().max(500).nullable().optional(),
  heightCm: z.number().positive().max(300).nullable().optional(),
  gender: z.string().max(30).nullable().optional(),
  save: z.boolean().optional(),
});

export async function generatePlan(req: AuthedRequest, res: Response) {
  const input = requestSchema.parse(req.body);
  const userId = req.userId!;

  const { plan, source } = await generateWorkoutPlan(input);

  await prisma.aiWorkoutRequest.create({
    data: {
      userId,
      goal: input.goal,
      experienceLevel: input.experienceLevel,
      daysPerWeek: input.daysPerWeek,
      equipment: input.equipment.join(','),
      injuries: input.injuries ?? null,
      age: input.age ?? null,
      weightKg: input.weightKg ?? null,
      heightCm: input.heightCm ?? null,
      gender: input.gender ?? null,
      responseJson: JSON.stringify(plan),
    },
  });

  if (input.save) {
    let inviteCode = generateInviteCode();
    for (let attempts = 0; attempts < 5; attempts++) {
      const clash = await prisma.workoutPlan.findUnique({ where: { inviteCode } });
      if (!clash) break;
      inviteCode = generateInviteCode();
    }

    const savedPlan = await prisma.workoutPlan.create({
      data: {
        name: plan.name,
        description: plan.description,
        goal: input.goal,
        isAiGenerated: true,
        createdById: userId,
        inviteCode,
        members: { create: { userId, role: 'OWNER' } },
        days: {
          create: plan.days.map((day, dayIndex) => ({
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
      include: {
        days: { include: { exercises: true }, orderBy: { dayIndex: 'asc' } },
        members: true,
      },
    });

    return res.status(201).json({ plan: savedPlan, source, saved: true });
  }

  res.json({ plan, source, saved: false });
}
