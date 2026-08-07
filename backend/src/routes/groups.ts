import { Router } from "express";
import crypto from "crypto";
import { body, validationResult } from "express-validator";
import { prisma } from "../config/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../middleware/errorHandler";
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

function validate(req: any) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    throw new ApiError(400, result.array()[0].msg as string);
  }
}

function generateInviteCode(): string {
  return crypto.randomBytes(4).toString("hex").toUpperCase();
}

async function assertMember(groupId: string, userId: string) {
  const membership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId } },
  });
  if (!membership) {
    throw new ApiError(403, "You are not a member of this group");
  }
  return membership;
}

// List the gym groups ("workout buddies") the current user belongs to.
router.get(
  "/",
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const groups = await prisma.group.findMany({
      where: { members: { some: { userId: req.userId } } },
      include: {
        members: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } },
        _count: { select: { plans: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ groups });
  })
);

router.post(
  "/",
  body("name").trim().notEmpty().withMessage("Group name is required"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    validate(req);
    const { name, description } = req.body as { name: string; description?: string };

    const group = await prisma.group.create({
      data: {
        name,
        description,
        inviteCode: generateInviteCode(),
        ownerId: req.userId!,
        members: {
          create: { userId: req.userId!, role: "OWNER" },
        },
      },
      include: { members: true },
    });

    res.status(201).json({ group });
  })
);

router.post(
  "/join",
  body("inviteCode").trim().notEmpty().withMessage("Invite code is required"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    validate(req);
    const { inviteCode } = req.body as { inviteCode: string };

    const group = await prisma.group.findUnique({ where: { inviteCode: inviteCode.toUpperCase() } });
    if (!group) {
      throw new ApiError(404, "No group found with that invite code");
    }

    const existing = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId: group.id, userId: req.userId! } },
    });
    if (existing) {
      return res.json({ group });
    }

    await prisma.groupMember.create({
      data: { groupId: group.id, userId: req.userId!, role: "MEMBER" },
    });

    res.status(201).json({ group });
  })
);

router.get(
  "/:groupId",
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    await assertMember(req.params.groupId, req.userId!);

    const group = await prisma.group.findUnique({
      where: { id: req.params.groupId },
      include: {
        members: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } },
        plans: { orderBy: { createdAt: "desc" } },
      },
    });
    if (!group) {
      throw new ApiError(404, "Group not found");
    }
    res.json({ group });
  })
);

router.delete(
  "/:groupId/leave",
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const membership = await assertMember(req.params.groupId, req.userId!);
    if (membership.role === "OWNER") {
      throw new ApiError(400, "Group owners cannot leave; delete the group instead");
    }
    await prisma.groupMember.delete({ where: { id: membership.id } });
    res.status(204).send();
  })
);

export default router;
