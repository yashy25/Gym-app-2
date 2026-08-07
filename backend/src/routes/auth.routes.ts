import { Router, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { hashPassword, verifyPassword } from "../utils/password";
import {
  signAccessToken,
  generateRefreshToken,
  refreshTokenExpiryDate,
} from "../utils/jwt";
import { verifyGoogleIdToken } from "../services/googleAuthService";
import { ApiError } from "../middleware/errorHandler";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { isProduction } from "../config/env";
import type { User } from "@prisma/client";

const router = Router();

const REFRESH_COOKIE = "gym_app_refresh_token";

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax" as const,
  path: "/api/auth",
};

async function issueSession(res: Response, user: User) {
  const accessToken = signAccessToken({ sub: user.id, email: user.email });
  const refreshToken = generateRefreshToken();

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: refreshTokenExpiryDate(),
    },
  });

  res.cookie(REFRESH_COOKIE, refreshToken, {
    ...cookieOptions,
    expires: refreshTokenExpiryDate(),
  });

  return accessToken;
}

function publicUser(user: User) {
  const { passwordHash, ...rest } = user;
  return rest;
}

const signupSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(100),
});

router.post("/signup", async (req: Request, res: Response) => {
  const { name, email, password } = signupSchema.parse(req.body);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, "An account with that email already exists");
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { name, email, passwordHash },
  });

  const accessToken = await issueSession(res, user);
  res.status(201).json({ user: publicUser(user), accessToken });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = loginSchema.parse(req.body);

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.passwordHash) {
    throw new ApiError(401, "Invalid email or password");
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    throw new ApiError(401, "Invalid email or password");
  }

  const accessToken = await issueSession(res, user);
  res.json({ user: publicUser(user), accessToken });
});

const googleSchema = z.object({
  idToken: z.string().min(1),
});

router.post("/google", async (req: Request, res: Response) => {
  const { idToken } = googleSchema.parse(req.body);
  const profile = await verifyGoogleIdToken(idToken);

  let user = await prisma.user.findUnique({ where: { email: profile.email } });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email: profile.email,
        name: profile.name,
        googleId: profile.googleId,
        avatarUrl: profile.avatarUrl,
      },
    });
  } else if (!user.googleId) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { googleId: profile.googleId, avatarUrl: user.avatarUrl ?? profile.avatarUrl },
    });
  }

  const accessToken = await issueSession(res, user);
  res.json({ user: publicUser(user), accessToken });
});

router.post("/refresh", async (req: Request, res: Response) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) {
    throw new ApiError(401, "No refresh token provided");
  }

  const stored = await prisma.refreshToken.findUnique({ where: { token } });
  if (!stored || stored.expiresAt < new Date()) {
    throw new ApiError(401, "Refresh token invalid or expired");
  }

  const user = await prisma.user.findUnique({ where: { id: stored.userId } });
  if (!user) {
    throw new ApiError(401, "User not found");
  }

  await prisma.refreshToken.delete({ where: { token } });
  const accessToken = await issueSession(res, user);
  res.json({ user: publicUser(user), accessToken });
});

router.post("/logout", async (req: Request, res: Response) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (token) {
    await prisma.refreshToken.deleteMany({ where: { token } });
  }
  res.clearCookie(REFRESH_COOKIE, { path: "/api/auth" });
  res.status(204).send();
});

router.get("/me", requireAuth, async (req: AuthedRequest, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  res.json({ user: publicUser(user) });
});

export default router;
