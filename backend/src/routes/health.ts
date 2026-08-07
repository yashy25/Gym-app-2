import { Router } from "express";
import { body, query, validationResult } from "express-validator";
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

// Apple HealthKit only exposes data to native iOS apps, so a browser-based
// app cannot read it directly. This connect/sync pair is designed to be fed
// by a small companion (a Shortcuts automation or a thin native "sync
// bridge") that posts daily HealthKit totals here on the user's behalf.
router.post(
  "/connect",
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const user = await prisma.user.update({
      where: { id: req.userId },
      data: { appleHealthConnected: true },
    });
    res.json({ appleHealthConnected: user.appleHealthConnected });
  })
);

router.post(
  "/disconnect",
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const user = await prisma.user.update({
      where: { id: req.userId },
      data: { appleHealthConnected: false },
    });
    res.json({ appleHealthConnected: user.appleHealthConnected });
  })
);

router.post(
  "/sync",
  body("date").isISO8601().withMessage("A valid date is required"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    validate(req);
    const { date, caloriesBurned, activeMinutes, steps } = req.body as {
      date: string;
      caloriesBurned?: number;
      activeMinutes?: number;
      steps?: number;
    };

    const dayOnly = new Date(date);
    dayOnly.setUTCHours(0, 0, 0, 0);

    const sync = await prisma.healthSync.upsert({
      where: { userId_date: { userId: req.userId!, date: dayOnly } },
      update: { caloriesBurned, activeMinutes, steps, source: "APPLE_HEALTH" },
      create: {
        userId: req.userId!,
        date: dayOnly,
        caloriesBurned,
        activeMinutes,
        steps,
        source: "APPLE_HEALTH",
      },
    });

    res.status(201).json({ sync });
  })
);

router.get(
  "/",
  query("from").optional().isISO8601(),
  query("to").optional().isISO8601(),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    validate(req);
    const from = req.query.from ? new Date(req.query.from as string) : new Date(Date.now() - 30 * 86400000);
    const to = req.query.to ? new Date(req.query.to as string) : new Date();

    const syncs = await prisma.healthSync.findMany({
      where: { userId: req.userId, date: { gte: from, lte: to } },
      orderBy: { date: "desc" },
    });

    res.json({ syncs });
  })
);

export default router;
