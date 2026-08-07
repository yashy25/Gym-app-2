import { Router } from "express";
import rateLimit from "express-rate-limit";
import { signup, login, googleAuth, appleAuth, refresh, logout } from "../controllers/auth.controller";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/signup", authLimiter, signup);
router.post("/login", authLimiter, login);
router.post("/google", authLimiter, googleAuth);
router.post("/apple", authLimiter, appleAuth);
router.post("/refresh", refresh);
router.post("/logout", logout);

export default router;
