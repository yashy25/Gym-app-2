import { Router } from "express";
import { z } from "zod";
import { nanoid } from "nanoid";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { requireAuth } from "../middleware/auth";
import { badRequest, forbidden, notFound } from "../utils/httpError";

const router = Router();
router.use(requireAuth);

async function assertMember(groupId: string, userId: string) {
  const membership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId } },
  });
  if (!membership) throw forbidden("You are not a member of this group");
  return membership;
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const groups = await prisma.group.findMany({
      where: { members: { some: { userId: req.userId } } },
      include: {
        members: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } },
        _count: { select: { workoutPlans: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ groups });
  })
);

const createGroupSchema = z.object({
  name: z.string().min(1).max(100),
});

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { name } = createGroupSchema.parse(req.body);
    const inviteCode = nanoid(8).toUpperCase();

    const group = await prisma.group.create({
      data: {
        name,
        inviteCode,
        createdById: req.userId!,
        members: { create: { userId: req.userId!, role: "OWNER" } },
      },
      include: { members: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } } },
    });

    res.status(201).json({ group });
  })
);

const joinGroupSchema = z.object({
  inviteCode: z.string().min(1),
});

router.post(
  "/join",
  asyncHandler(async (req, res) => {
    const { inviteCode } = joinGroupSchema.parse(req.body);
    const group = await prisma.group.findUnique({ where: { inviteCode: inviteCode.toUpperCase() } });
    if (!group) throw notFound("No group found with that invite code");

    const existing = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId: group.id, userId: req.userId! } },
    });
    if (existing) throw badRequest("You are already a member of this group");

    await prisma.groupMember.create({ data: { groupId: group.id, userId: req.userId! } });

    const fullGroup = await prisma.group.findUnique({
      where: { id: group.id },
      include: { members: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } } },
    });

    res.status(201).json({ group: fullGroup });
  })
);

router.get(
  "/:groupId",
  asyncHandler(async (req, res) => {
    await assertMember(req.params.groupId, req.userId!);
    const group = await prisma.group.findUnique({
      where: { id: req.params.groupId },
      include: {
        members: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } },
        workoutPlans: { include: { days: { include: { exercises: true } } } },
      },
    });
    if (!group) throw notFound("Group not found");
    res.json({ group });
  })
);

router.delete(
  "/:groupId/leave",
  asyncHandler(async (req, res) => {
    const membership = await assertMember(req.params.groupId, req.userId!);
    if (membership.role === "OWNER") {
      throw badRequest("Group owner cannot leave. Delete the group instead.");
    }
    await prisma.groupMember.delete({ where: { id: membership.id } });
    res.status(204).send();
  })
);

export default router;
