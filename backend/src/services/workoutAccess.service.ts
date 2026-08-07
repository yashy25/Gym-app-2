import { prisma } from "../config/prisma";
import { AppError } from "../utils/AppError";

export async function findAccessiblePlan(planId: string, userId: string) {
  const plan = await prisma.workoutPlan.findFirst({
    where: {
      id: planId,
      OR: [
        { createdById: userId },
        { collaborators: { some: { userId } } },
        { group: { members: { some: { userId } } } },
      ],
    },
    include: {
      createdBy: { select: { id: true, name: true, avatarUrl: true } },
      group: { select: { id: true, name: true } },
      collaborators: { include: { user: { select: { id: true, name: true, avatarUrl: true, email: true } } } },
      days: {
        orderBy: { order: "asc" },
        include: { exercises: { orderBy: { order: "asc" }, include: { exercise: true } } },
      },
    },
  });
  if (!plan) throw new AppError("Workout plan not found", 404);
  return plan;
}

export async function assertCanEditPlan(planId: string, userId: string) {
  const plan = await prisma.workoutPlan.findFirst({
    where: {
      id: planId,
      OR: [
        { createdById: userId },
        { collaborators: { some: { userId, role: "EDITOR" } } },
      ],
    },
  });
  if (!plan) throw new AppError("You don't have permission to edit this plan", 403);
  return plan;
}

export async function assertOwnsPlan(planId: string, userId: string) {
  const plan = await prisma.workoutPlan.findFirst({ where: { id: planId, createdById: userId } });
  if (!plan) throw new AppError("Only the plan owner can do this", 403);
  return plan;
}
