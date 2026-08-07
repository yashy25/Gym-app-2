import { Response } from "express";
import { z } from "zod";
import { nanoid } from "nanoid";
import { prisma } from "../config/prisma";
import { AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";

const createGroupSchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().max(500).optional(),
});

export const createGroup = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const { name, description } = createGroupSchema.parse(req.body);
  const group = await prisma.group.create({
    data: {
      name,
      description,
      inviteCode: nanoid(8).toUpperCase(),
      members: {
        create: { userId: req.userId!, role: "OWNER" },
      },
    },
    include: { members: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } } },
  });
  res.status(201).json({ group });
});

export const listMyGroups = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const groups = await prisma.group.findMany({
    where: { members: { some: { userId: req.userId } } },
    include: {
      members: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } },
      _count: { select: { plans: true, checkIns: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  res.json({ groups });
});

export const getGroup = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const group = await prisma.group.findFirst({
    where: { id: req.params.id, members: { some: { userId: req.userId } } },
    include: {
      members: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } },
      plans: { select: { id: true, name: true, goal: true, difficulty: true, updatedAt: true } },
    },
  });
  if (!group) throw new AppError("Group not found", 404);
  res.json({ group });
});

const joinGroupSchema = z.object({ inviteCode: z.string().min(4).max(20) });

export const joinGroup = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const { inviteCode } = joinGroupSchema.parse(req.body);
  const group = await prisma.group.findUnique({ where: { inviteCode: inviteCode.toUpperCase() } });
  if (!group) throw new AppError("Invalid invite code", 404);

  const existing = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId: group.id, userId: req.userId! } },
  });
  if (existing) throw new AppError("You're already a member of this group", 409);

  await prisma.groupMember.create({ data: { groupId: group.id, userId: req.userId!, role: "MEMBER" } });
  res.status(201).json({ group });
});

export const leaveGroup = asyncHandler(async (req: AuthedRequest, res: Response) => {
  await prisma.groupMember.deleteMany({ where: { groupId: req.params.id, userId: req.userId } });
  res.status(204).send();
});

export const listGroupCheckIns = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const membership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId: req.params.id, userId: req.userId! } },
  });
  if (!membership) throw new AppError("You're not a member of this group", 403);

  const checkIns = await prisma.checkIn.findMany({
    where: { groupId: req.params.id },
    include: { user: { select: { id: true, name: true, avatarUrl: true } } },
    orderBy: { date: "desc" },
    take: 50,
  });
  res.json({ checkIns });
});
