import { Router } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { serializeUser } from "../utils/serialize";
import { asyncHandler, ApiError } from "../middleware/errorHandler";
import { requireAuth } from "../middleware/auth";
import { randomInviteCode } from "../utils/random";

const router = Router();
router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const userId = req.userId!;
    const groups = await prisma.group.findMany({
      where: { members: { some: { userId } } },
      include: { members: { include: { user: true } }, owner: true },
      orderBy: { createdAt: "desc" },
    });

    res.json({
      groups: groups.map((g) => ({
        ...g,
        owner: serializeUser(g.owner),
        members: g.members.map((m) => ({ ...m, user: serializeUser(m.user) })),
      })),
    });
  })
);

const createSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(500).optional(),
});

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { name, description } = createSchema.parse(req.body);
    const userId = req.userId!;

    const group = await prisma.group.create({
      data: {
        name,
        description,
        ownerId: userId,
        inviteCode: randomInviteCode(),
        members: { create: { userId, role: "owner" } },
      },
      include: { members: { include: { user: true } }, owner: true },
    });

    res.status(201).json({
      group: {
        ...group,
        owner: serializeUser(group.owner),
        members: group.members.map((m) => ({ ...m, user: serializeUser(m.user) })),
      },
    });
  })
);

const joinSchema = z.object({ inviteCode: z.string().min(4) });

router.post(
  "/join",
  asyncHandler(async (req, res) => {
    const { inviteCode } = joinSchema.parse(req.body);
    const userId = req.userId!;

    const group = await prisma.group.findUnique({ where: { inviteCode: inviteCode.toUpperCase() } });
    if (!group) throw new ApiError(404, "No group found with that invite code");

    const existing = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId: group.id, userId } },
    });
    if (existing) throw new ApiError(409, "You're already a member of this group");

    await prisma.groupMember.create({ data: { groupId: group.id, userId, role: "member" } });
    res.status(201).json({ group });
  })
);

router.delete(
  "/:id/leave",
  asyncHandler(async (req, res) => {
    const userId = req.userId!;
    const membership = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId: req.params.id, userId } },
    });
    if (!membership) throw new ApiError(404, "You're not a member of this group");
    if (membership.role === "owner") {
      throw new ApiError(400, "Group owners can't leave; delete the group instead");
    }
    await prisma.groupMember.delete({ where: { id: membership.id } });
    res.status(204).send();
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const userId = req.userId!;
    const group = await prisma.group.findUnique({ where: { id: req.params.id } });
    if (!group || group.ownerId !== userId) throw new ApiError(404, "Group not found");
    await prisma.group.delete({ where: { id: group.id } });
    res.status(204).send();
  })
);

export default router;
