import { Router, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";

const router = Router();
router.use(requireAuth);

async function assertMembership(groupId: string, userId: string) {
  const membership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId } },
  });
  if (!membership) {
    throw new ApiError(403, "You are not a member of this group");
  }
  return membership;
}

router.get("/", async (req: AuthedRequest, res: Response) => {
  const groups = await prisma.workoutGroup.findMany({
    where: { members: { some: { userId: req.userId } } },
    include: {
      members: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } },
      _count: { select: { workoutPlans: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  res.json({ groups });
});

const createGroupSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
});

router.post("/", async (req: AuthedRequest, res: Response) => {
  const { name, description } = createGroupSchema.parse(req.body);
  const group = await prisma.workoutGroup.create({
    data: {
      name,
      description,
      ownerId: req.userId!,
      members: { create: { userId: req.userId!, role: "OWNER" } },
    },
    include: { members: true },
  });
  res.status(201).json({ group });
});

router.get("/:groupId", async (req: AuthedRequest, res: Response) => {
  await assertMembership(req.params.groupId, req.userId!);
  const group = await prisma.workoutGroup.findUnique({
    where: { id: req.params.groupId },
    include: {
      members: { include: { user: { select: { id: true, name: true, avatarUrl: true, email: true } } } },
      workoutPlans: { orderBy: { createdAt: "desc" } },
      invites: { where: { status: "PENDING" } },
    },
  });
  if (!group) throw new ApiError(404, "Group not found");
  res.json({ group });
});

const inviteSchema = z.object({ email: z.string().email() });

router.post("/:groupId/invites", async (req: AuthedRequest, res: Response) => {
  const { groupId } = req.params;
  const membership = await assertMembership(groupId, req.userId!);
  if (membership.role === "MEMBER") {
    throw new ApiError(403, "Only owners/admins can invite members");
  }

  const { email } = inviteSchema.parse(req.body);

  const invitedUser = await prisma.user.findUnique({ where: { email } });
  if (invitedUser) {
    const existingMember = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId, userId: invitedUser.id } },
    });
    if (existingMember) {
      throw new ApiError(409, "That person is already in the group");
    }
  }

  const invite = await prisma.groupInvite.upsert({
    where: { groupId_email: { groupId, email } },
    update: { status: "PENDING" },
    create: { groupId, email, invitedById: req.userId! },
  });

  res.status(201).json({ invite });
});

router.get("/invites/pending", async (req: AuthedRequest, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  const invites = await prisma.groupInvite.findMany({
    where: { email: user!.email, status: "PENDING" },
    include: { group: true },
  });
  res.json({ invites });
});

router.post("/invites/:inviteId/respond", async (req: AuthedRequest, res: Response) => {
  const respondSchema = z.object({ accept: z.boolean() });
  const { accept } = respondSchema.parse(req.body);

  const invite = await prisma.groupInvite.findUnique({ where: { id: req.params.inviteId } });
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!invite || !user || invite.email !== user.email) {
    throw new ApiError(404, "Invite not found");
  }

  if (accept) {
    await prisma.$transaction([
      prisma.groupInvite.update({ where: { id: invite.id }, data: { status: "ACCEPTED" } }),
      prisma.groupMember.upsert({
        where: { groupId_userId: { groupId: invite.groupId, userId: user.id } },
        update: {},
        create: { groupId: invite.groupId, userId: user.id, role: "MEMBER" },
      }),
    ]);
  } else {
    await prisma.groupInvite.update({ where: { id: invite.id }, data: { status: "DECLINED" } });
  }

  res.json({ success: true });
});

router.delete("/:groupId/members/:userId", async (req: AuthedRequest, res: Response) => {
  const { groupId, userId } = req.params;
  const membership = await assertMembership(groupId, req.userId!);
  const isSelf = userId === req.userId;
  if (!isSelf && membership.role === "MEMBER") {
    throw new ApiError(403, "Only owners/admins can remove members");
  }
  await prisma.groupMember.delete({ where: { groupId_userId: { groupId, userId } } });
  res.status(204).send();
});

export default router;
