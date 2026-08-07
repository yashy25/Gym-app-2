import { Router } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { serializeUser } from "../utils/serialize";
import { asyncHandler, ApiError } from "../middleware/errorHandler";
import { requireAuth } from "../middleware/auth";
import { randomToken } from "../utils/random";

const router = Router();
router.use(requireAuth);

const updateProfileSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  age: z.number().int().min(10).max(100).optional(),
  sex: z.enum(["male", "female", "other"]).optional(),
  weightKg: z.number().min(20).max(400).optional(),
  heightCm: z.number().min(100).max(260).optional(),
  goal: z.enum(["lose_weight", "build_muscle", "endurance", "general_fitness", "strength"]).optional(),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active", "very_active"]).optional(),
  experienceLevel: z.enum(["beginner", "intermediate", "advanced"]).optional(),
  equipment: z.enum(["full_gym", "home_basic", "bodyweight_only"]).optional(),
  daysPerWeek: z.number().int().min(1).max(7).optional(),
  avatarUrl: z.string().url().optional(),
});

router.get(
  "/me",
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) throw new ApiError(404, "User not found");
    res.json({ user: serializeUser(user) });
  })
);

router.patch(
  "/me",
  asyncHandler(async (req, res) => {
    const data = updateProfileSchema.parse(req.body);
    const user = await prisma.user.update({ where: { id: req.userId }, data });
    res.json({ user: serializeUser(user) });
  })
);

router.post(
  "/me/health-sync-token/rotate",
  asyncHandler(async (req, res) => {
    const token = randomToken(16);
    await prisma.user.update({ where: { id: req.userId }, data: { healthSyncToken: token } });
    res.json({ healthSyncToken: token });
  })
);

router.get(
  "/me/health-sync-token",
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) throw new ApiError(404, "User not found");
    res.json({ healthSyncToken: user.healthSyncToken });
  })
);

router.get(
  "/search",
  asyncHandler(async (req, res) => {
    const query = String(req.query.q ?? "").trim();
    if (query.length < 2) return res.json({ users: [] });

    const users = await prisma.user.findMany({
      where: {
        AND: [
          { id: { not: req.userId } },
          {
            OR: [
              { email: { contains: query.toLowerCase() } },
              { name: { contains: query } },
            ],
          },
        ],
      },
      take: 10,
    });

    res.json({ users: users.map(serializeUser) });
  })
);

export default router;
