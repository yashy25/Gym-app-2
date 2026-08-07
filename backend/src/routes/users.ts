import { Router } from "express";
import { body, validationResult } from "express-validator";
import { prisma } from "../config/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../middleware/errorHandler";
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";
import { serializeUser } from "../utils/serializeUser";

const router = Router();
router.use(requireAuth);

function validate(req: any) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    throw new ApiError(400, result.array()[0].msg as string);
  }
}

router.put(
  "/me",
  body("age").optional({ nullable: true }).isInt({ min: 10, max: 100 }),
  body("weightKg").optional({ nullable: true }).isFloat({ min: 20, max: 400 }),
  body("heightCm").optional({ nullable: true }).isFloat({ min: 100, max: 250 }),
  body("dailyCalorieGoal").optional({ nullable: true }).isInt({ min: 800, max: 8000 }),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    validate(req);
    const {
      name,
      age,
      sex,
      weightKg,
      heightCm,
      goal,
      experienceLevel,
      dailyCalorieGoal,
      proteinGoalG,
      carbsGoalG,
      fatGoalG,
      avatarUrl,
    } = req.body;

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: {
        name,
        age,
        sex,
        weightKg,
        heightCm,
        goal,
        experienceLevel,
        dailyCalorieGoal,
        proteinGoalG,
        carbsGoalG,
        fatGoalG,
        avatarUrl,
      },
    });

    res.json({ user: serializeUser(user) });
  })
);

export default router;
