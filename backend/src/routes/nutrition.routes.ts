import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { searchFoods, createEntry, listEntries, deleteEntry, weeklySummary } from "../controllers/nutrition.controller";

const router = Router();

router.use(requireAuth);
router.get("/foods/search", searchFoods);
router.post("/entries", createEntry);
router.get("/entries", listEntries);
router.delete("/entries/:id", deleteEntry);
router.get("/summary/weekly", weeklySummary);

export default router;
