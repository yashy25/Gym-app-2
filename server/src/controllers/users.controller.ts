import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { serializeUser } from '../utils/serialize';
import { HttpError } from '../utils/HttpError';
import { AuthedRequest } from '../middleware/auth';

const updateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  age: z.number().int().min(10).max(120).nullable().optional(),
  weightKg: z.number().positive().max(500).nullable().optional(),
  heightCm: z.number().positive().max(300).nullable().optional(),
  gender: z.string().max(30).nullable().optional(),
  goal: z.enum(['LOSE_WEIGHT', 'BUILD_MUSCLE', 'MAINTAIN', 'ENDURANCE', 'GENERAL_FITNESS']).optional(),
  activityLevel: z.enum(['SEDENTARY', 'LIGHT', 'MODERATE', 'ACTIVE', 'VERY_ACTIVE']).optional(),
  experienceLevel: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
  dailyCalorieGoal: z.number().int().positive().max(10000).nullable().optional(),
});

export async function updateMe(req: AuthedRequest, res: Response) {
  const data = updateSchema.parse(req.body);
  const user = await prisma.user.update({ where: { id: req.userId }, data });
  res.json({ user: serializeUser(user) });
}

const searchSchema = z.object({
  email: z.string().email(),
});

export async function findByEmail(req: AuthedRequest, res: Response) {
  const { email } = searchSchema.parse(req.query);
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) throw new HttpError(404, 'No user found with that email');
  res.json({ user: { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl } });
}
