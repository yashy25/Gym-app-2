import { Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { findAccessiblePlan, assertCanEditPlan, assertOwnsPlan } from "../services/workoutAccess.service";

const goalEnum = z.enum(["LOSE_FAT", "BUILD_MUSCLE", "GAIN_STRENGTH", "IMPROVE_ENDURANCE", "GENERAL_FITNESS", "MAINTAIN"]);
const levelEnum = z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]);

const createPlanSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(1000).optional(),
  goal: goalEnum.optional(),
  difficulty: levelEnum.optional(),
  groupId: z.string().uuid().optional(),
});

export const createPlan = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const data = createPlanSchema.parse(req.body);

  if (data.groupId) {
    const membership = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId: data.groupId, userId: req.userId! } },
    });
    if (!membership) throw new AppError("You're not a member of that group", 403);
  }

  const plan = await prisma.workoutPlan.create({
    data: { ...data, createdById: req.userId! },
    include: { days: true },
  });
  res.status(201).json({ plan });
});

export const listPlans = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const plans = await prisma.workoutPlan.findMany({
    where: {
      OR: [
        { createdById: req.userId },
        { collaborators: { some: { userId: req.userId } } },
        { group: { members: { some: { userId: req.userId } } } },
      ],
    },
    include: {
      createdBy: { select: { id: true, name: true, avatarUrl: true } },
      group: { select: { id: true, name: true } },
      _count: { select: { days: true } },
    },
    orderBy: { updatedAt: "desc" },
  });
  res.json({ plans });
});

export const getPlan = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const plan = await findAccessiblePlan(req.params.id, req.userId!);
  res.json({ plan });
});

const updatePlanSchema = createPlanSchema.partial();

export const updatePlan = asyncHandler(async (req: AuthedRequest, res: Response) => {
  await assertCanEditPlan(req.params.id, req.userId!);
  const data = updatePlanSchema.parse(req.body);
  const plan = await prisma.workoutPlan.update({ where: { id: req.params.id }, data });
  res.json({ plan });
});

export const deletePlan = asyncHandler(async (req: AuthedRequest, res: Response) => {
  await assertOwnsPlan(req.params.id, req.userId!);
  await prisma.workoutPlan.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

export const duplicatePlan = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const original = await findAccessiblePlan(req.params.id, req.userId!);
  const copy = await prisma.workoutPlan.create({
    data: {
      name: `${original.name} (copy)`,
      description: original.description,
      goal: original.goal,
      difficulty: original.difficulty,
      createdById: req.userId!,
      days: {
        create: original.days.map((day) => ({
          name: day.name,
          order: day.order,
          dayOfWeek: day.dayOfWeek,
          exercises: {
            create: day.exercises.map((ex) => ({
              exerciseId: ex.exerciseId,
              order: ex.order,
              sets: ex.sets,
              reps: ex.reps,
              restSeconds: ex.restSeconds,
              targetWeightKg: ex.targetWeightKg,
              notes: ex.notes,
            })),
          },
        })),
      },
    },
    include: { days: { include: { exercises: true } } },
  });
  res.status(201).json({ plan: copy });
});

// --- Days ---

const dayCreateSchema = z.object({
  name: z.string().min(1).max(80),
  order: z.number().int().min(0).default(0),
  dayOfWeek: z.number().int().min(0).max(6).optional(),
});

export const addDay = asyncHandler(async (req: AuthedRequest, res: Response) => {
  await assertCanEditPlan(req.params.id, req.userId!);
  const data = dayCreateSchema.parse(req.body);
  const day = await prisma.workoutDay.create({ data: { ...data, planId: req.params.id } });
  await prisma.workoutPlan.update({ where: { id: req.params.id }, data: { updatedAt: new Date() } });
  res.status(201).json({ day });
});

const dayUpdateSchema = dayCreateSchema.partial();

export const updateDay = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const day = await prisma.workoutDay.findUnique({ where: { id: req.params.dayId } });
  if (!day) throw new AppError("Workout day not found", 404);
  await assertCanEditPlan(day.planId, req.userId!);
  const data = dayUpdateSchema.parse(req.body);
  const updated = await prisma.workoutDay.update({ where: { id: req.params.dayId }, data });
  res.json({ day: updated });
});

export const deleteDay = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const day = await prisma.workoutDay.findUnique({ where: { id: req.params.dayId } });
  if (!day) throw new AppError("Workout day not found", 404);
  await assertCanEditPlan(day.planId, req.userId!);
  await prisma.workoutDay.delete({ where: { id: req.params.dayId } });
  res.status(204).send();
});

// --- Exercises within a day ---

const exerciseAddSchema = z.object({
  exerciseId: z.string().uuid(),
  order: z.number().int().min(0).default(0),
  sets: z.number().int().min(1).max(20),
  reps: z.string().min(1).max(30),
  restSeconds: z.number().int().min(0).max(600).default(60),
  targetWeightKg: z.number().min(0).optional(),
  notes: z.string().max(300).optional(),
});

export const addExerciseToDay = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const day = await prisma.workoutDay.findUnique({ where: { id: req.params.dayId } });
  if (!day) throw new AppError("Workout day not found", 404);
  await assertCanEditPlan(day.planId, req.userId!);

  const data = exerciseAddSchema.parse(req.body);
  const workoutExercise = await prisma.workoutExercise.create({
    data: { ...data, workoutDayId: req.params.dayId },
    include: { exercise: true },
  });
  res.status(201).json({ workoutExercise });
});

const exerciseUpdateSchema = exerciseAddSchema.partial();

export const updateWorkoutExercise = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const we = await prisma.workoutExercise.findUnique({
    where: { id: req.params.weId },
    include: { workoutDay: true },
  });
  if (!we) throw new AppError("Exercise entry not found", 404);
  await assertCanEditPlan(we.workoutDay.planId, req.userId!);

  const data = exerciseUpdateSchema.parse(req.body);
  const updated = await prisma.workoutExercise.update({
    where: { id: req.params.weId },
    data,
    include: { exercise: true },
  });
  res.json({ workoutExercise: updated });
});

export const deleteWorkoutExercise = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const we = await prisma.workoutExercise.findUnique({
    where: { id: req.params.weId },
    include: { workoutDay: true },
  });
  if (!we) throw new AppError("Exercise entry not found", 404);
  await assertCanEditPlan(we.workoutDay.planId, req.userId!);
  await prisma.workoutExercise.delete({ where: { id: req.params.weId } });
  res.status(204).send();
});

// --- Sharing ---

const shareSchema = z.object({
  email: z.string().email(),
  role: z.enum(["EDITOR", "VIEWER"]).default("VIEWER"),
});

export const sharePlan = asyncHandler(async (req: AuthedRequest, res: Response) => {
  await assertOwnsPlan(req.params.id, req.userId!);
  const { email, role } = shareSchema.parse(req.body);

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) throw new AppError("No account found with that email", 404);
  if (user.id === req.userId) throw new AppError("You already own this plan", 400);

  const collaborator = await prisma.planCollaborator.upsert({
    where: { planId_userId: { planId: req.params.id, userId: user.id } },
    update: { role },
    create: { planId: req.params.id, userId: user.id, role },
    include: { user: { select: { id: true, name: true, avatarUrl: true, email: true } } },
  });
  res.status(201).json({ collaborator });
});

export const unsharePlan = asyncHandler(async (req: AuthedRequest, res: Response) => {
  await assertOwnsPlan(req.params.id, req.userId!);
  await prisma.planCollaborator.deleteMany({
    where: { planId: req.params.id, userId: req.params.userId },
  });
  res.status(204).send();
});
