import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { getMe, updateMe, getCalorieGoal } from "../controllers/users.controller";

const router = Router();

router.use(requireAuth);
router.get("/me", getMe);
router.patch("/me", updateMe);
router.get("/me/calorie-goal", getCalorieGoal);

export default router;
