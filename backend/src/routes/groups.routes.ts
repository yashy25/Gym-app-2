import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  createGroup,
  listMyGroups,
  getGroup,
  joinGroup,
  leaveGroup,
  listGroupCheckIns,
} from "../controllers/groups.controller";

const router = Router();

router.use(requireAuth);
router.post("/", createGroup);
router.get("/", listMyGroups);
router.get("/:id", getGroup);
router.post("/join", joinGroup);
router.delete("/:id/members/me", leaveGroup);
router.get("/:id/check-ins", listGroupCheckIns);

export default router;
