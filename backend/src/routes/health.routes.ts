import { Router } from "express";
import { requireAuth, requireApiKey } from "../middleware/auth";
import {
  createApiKey,
  listApiKeys,
  revokeApiKey,
  syncHealthData,
  listHealthEntries,
  healthSummary,
} from "../controllers/health.controller";

const router = Router();

// Personal access key management (requires a normal logged-in session)
router.post("/api-keys", requireAuth, createApiKey);
router.get("/api-keys", requireAuth, listApiKeys);
router.delete("/api-keys/:id", requireAuth, revokeApiKey);

router.get("/entries", requireAuth, listHealthEntries);
router.get("/summary", requireAuth, healthSummary);

// Sync endpoint is authenticated via a personal API key instead of a JWT session,
// so it can be called from an iOS Shortcuts automation that reads Apple Health.
router.post("/sync", requireApiKey, syncHealthData);

export default router;
