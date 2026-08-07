import { Router } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { serializeUser } from "../utils/serialize";
import { asyncHandler, ApiError } from "../middleware/errorHandler";
import { requireAuth } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

// List friendships (accepted, pending sent, pending received)
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const userId = req.userId!;
    const friendships = await prisma.friendship.findMany({
      where: { OR: [{ requesterId: userId }, { addresseeId: userId }] },
      include: { requester: true, addressee: true },
      orderBy: { createdAt: "desc" },
    });

    const shaped = friendships.map((f) => {
      const isRequester = f.requesterId === userId;
      const friend = isRequester ? f.addressee : f.requester;
      return {
        id: f.id,
        status: f.status,
        direction: isRequester ? "outgoing" : "incoming",
        friend: serializeUser(friend),
        createdAt: f.createdAt,
      };
    });

    res.json({ friendships: shaped });
  })
);

const requestSchema = z.object({ email: z.string().email() });

router.post(
  "/request",
  asyncHandler(async (req, res) => {
    const { email } = requestSchema.parse(req.body);
    const userId = req.userId!;

    const addressee = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!addressee) throw new ApiError(404, "No account found with that email");
    if (addressee.id === userId) throw new ApiError(400, "You can't add yourself as a friend");

    const existing = await prisma.friendship.findFirst({
      where: {
        OR: [
          { requesterId: userId, addresseeId: addressee.id },
          { requesterId: addressee.id, addresseeId: userId },
        ],
      },
    });
    if (existing) throw new ApiError(409, "A friend request already exists between you two");

    const friendship = await prisma.friendship.create({
      data: { requesterId: userId, addresseeId: addressee.id, status: "pending" },
    });

    res.status(201).json({ friendship });
  })
);

const respondSchema = z.object({ status: z.enum(["accepted", "declined"]) });

router.patch(
  "/:id/respond",
  asyncHandler(async (req, res) => {
    const { status } = respondSchema.parse(req.body);
    const userId = req.userId!;

    const friendship = await prisma.friendship.findUnique({ where: { id: req.params.id } });
    if (!friendship || friendship.addresseeId !== userId) {
      throw new ApiError(404, "Friend request not found");
    }

    const updated = await prisma.friendship.update({
      where: { id: friendship.id },
      data: { status },
    });

    res.json({ friendship: updated });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const userId = req.userId!;
    const friendship = await prisma.friendship.findUnique({ where: { id: req.params.id } });
    if (!friendship || (friendship.requesterId !== userId && friendship.addresseeId !== userId)) {
      throw new ApiError(404, "Friend request not found");
    }
    await prisma.friendship.delete({ where: { id: friendship.id } });
    res.status(204).send();
  })
);

export default router;
