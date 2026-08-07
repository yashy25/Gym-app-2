import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { createCheckIn, listMyCheckIns, getCheckInStats, deleteCheckIn } from "../controllers/checkins.controller";

const router = Router();

router.use(requireAuth);
router.post("/", createCheckIn);
router.get("/", listMyCheckIns);
router.get("/stats", getCheckInStats);
router.delete("/:id", deleteCheckIn);

export default router;
