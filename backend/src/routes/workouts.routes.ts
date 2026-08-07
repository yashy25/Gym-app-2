import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  createPlan,
  listPlans,
  getPlan,
  updatePlan,
  deletePlan,
  duplicatePlan,
  addDay,
  updateDay,
  deleteDay,
  addExerciseToDay,
  updateWorkoutExercise,
  deleteWorkoutExercise,
  sharePlan,
  unsharePlan,
} from "../controllers/workouts.controller";

const router = Router();

router.use(requireAuth);

router.post("/", createPlan);
router.get("/", listPlans);
router.get("/:id", getPlan);
router.patch("/:id", updatePlan);
router.delete("/:id", deletePlan);
router.post("/:id/duplicate", duplicatePlan);
router.post("/:id/share", sharePlan);
router.delete("/:id/share/:userId", unsharePlan);

router.post("/:id/days", addDay);
router.patch("/days/:dayId", updateDay);
router.delete("/days/:dayId", deleteDay);

router.post("/days/:dayId/exercises", addExerciseToDay);
router.patch("/exercises/:weId", updateWorkoutExercise);
router.delete("/exercises/:weId", deleteWorkoutExercise);

export default router;
