import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { listExercises } from "../controllers/exercises.controller";

const router = Router();

router.use(requireAuth);
router.get("/", listExercises);

export default router;
