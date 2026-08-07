import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { badRequest, conflict, unauthorized } from "../utils/httpError";
import { signToken } from "../utils/jwt";
import { verifyGoogleIdToken } from "../services/google.service";
import { requireAuth } from "../middleware/auth";
import { toPublicUser } from "./users.routes";

const router = Router();

const signupSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(100),
});

router.post(
  "/signup",
  asyncHandler(async (req, res) => {
    const data = signupSchema.parse(req.body);

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw conflict("An account with this email already exists");
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({
      data: { name: data.name, email: data.email, passwordHash },
    });

    const token = signToken({ userId: user.id });
    res.status(201).json({ token, user: toPublicUser(user) });
  })
);

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const data = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (!user || !user.passwordHash) {
      throw unauthorized("Invalid email or password");
    }

    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) {
      throw unauthorized("Invalid email or password");
    }

    const token = signToken({ userId: user.id });
    res.json({ token, user: toPublicUser(user) });
  })
);

const googleSchema = z.object({
  idToken: z.string().min(1),
});

router.post(
  "/google",
  asyncHandler(async (req, res) => {
    const { idToken } = googleSchema.parse(req.body);
    const profile = await verifyGoogleIdToken(idToken);

    let user = await prisma.user.findUnique({ where: { googleId: profile.googleId } });

    if (!user) {
      const existingByEmail = await prisma.user.findUnique({ where: { email: profile.email } });
      if (existingByEmail) {
        user = await prisma.user.update({
          where: { id: existingByEmail.id },
          data: { googleId: profile.googleId, avatarUrl: profile.avatarUrl },
        });
      } else {
        user = await prisma.user.create({
          data: {
            name: profile.name,
            email: profile.email,
            googleId: profile.googleId,
            avatarUrl: profile.avatarUrl,
          },
        });
      }
    }

    const token = signToken({ userId: user.id });
    res.json({ token, user: toPublicUser(user) });
  })
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) throw badRequest("User not found");
    res.json({ user: toPublicUser(user) });
  })
);

export default router;
