import { Router } from "express";
import bcrypt from "bcryptjs";
import { body, validationResult } from "express-validator";
import { OAuth2Client } from "google-auth-library";
import { prisma } from "../config/prisma";
import { env } from "../config/env";
import { signToken } from "../utils/jwt";
import { serializeUser } from "../utils/serializeUser";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../middleware/errorHandler";
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";

const router = Router();
const googleClient = new OAuth2Client(env.googleClientId);

function validate(req: any) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    throw new ApiError(400, result.array()[0].msg as string);
  }
}

router.post(
  "/signup",
  body("email").isEmail().withMessage("A valid email is required"),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
  body("name").trim().notEmpty().withMessage("Name is required"),
  asyncHandler(async (req, res) => {
    validate(req);
    const { email, password, name } = req.body as {
      email: string;
      password: string;
      name: string;
    };

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      throw new ApiError(409, "An account with that email already exists");
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        passwordHash,
        name,
        provider: "LOCAL",
      },
    });

    const token = signToken({ userId: user.id });
    res.status(201).json({ token, user: serializeUser(user) });
  })
);

router.post(
  "/login",
  body("email").isEmail().withMessage("A valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
  asyncHandler(async (req, res) => {
    validate(req);
    const { email, password } = req.body as { email: string; password: string };

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user || !user.passwordHash) {
      throw new ApiError(401, "Invalid email or password");
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new ApiError(401, "Invalid email or password");
    }

    const token = signToken({ userId: user.id });
    res.json({ token, user: serializeUser(user) });
  })
);

// Google Sign-In: the frontend uses Google Identity Services to obtain an ID
// token, which is verified here before we issue our own session JWT.
router.post(
  "/google",
  body("idToken").notEmpty().withMessage("Google idToken is required"),
  asyncHandler(async (req, res) => {
    validate(req);
    const { idToken } = req.body as { idToken: string };

    if (!env.googleClientId) {
      throw new ApiError(500, "Google Sign-In is not configured on the server");
    }

    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: env.googleClientId,
    });
    const payload = ticket.getPayload();
    if (!payload?.email) {
      throw new ApiError(401, "Unable to verify Google account");
    }

    let user = await prisma.user.findUnique({ where: { email: payload.email.toLowerCase() } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: payload.email.toLowerCase(),
          name: payload.name ?? payload.email.split("@")[0],
          avatarUrl: payload.picture,
          provider: "GOOGLE",
          googleId: payload.sub,
        },
      });
    } else if (!user.googleId) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { googleId: payload.sub, avatarUrl: user.avatarUrl ?? payload.picture },
      });
    }

    const token = signToken({ userId: user.id });
    res.json({ token, user: serializeUser(user) });
  })
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) {
      throw new ApiError(404, "User not found");
    }
    res.json({ user: serializeUser(user) });
  })
);

export default router;
