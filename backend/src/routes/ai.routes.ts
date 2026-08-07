import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/auth";
import { generatePlan, listMyIntakes } from "../controllers/ai.controller";

const router = Router();

const generateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(requireAuth);
router.post("/generate-plan", generateLimiter, generatePlan);
router.get("/intakes", listMyIntakes);

export default router;
