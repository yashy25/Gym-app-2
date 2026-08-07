import { Router } from "express";
import { z } from "zod";
import { OAuth2Client } from "google-auth-library";
import appleSignin from "apple-signin-auth";
import { prisma } from "../utils/prisma";
import { hashPassword, comparePassword } from "../utils/password";
import { signAuthToken } from "../utils/jwt";
import { randomToken } from "../utils/random";
import { serializeUser } from "../utils/serialize";
import { asyncHandler, ApiError } from "../middleware/errorHandler";
import { requireAuth } from "../middleware/auth";
import { env } from "../config/env";

const router = Router();
const googleClient = env.googleClientId ? new OAuth2Client(env.googleClientId) : null;

const signupSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  password: z.string().min(8).max(200),
});

router.post(
  "/signup",
  asyncHandler(async (req, res) => {
    const { name, email, password } = signupSchema.parse(req.body);

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      throw new ApiError(409, "An account with this email already exists");
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        passwordHash,
        provider: "local",
        healthSyncToken: randomToken(16),
      },
    });

    const token = signAuthToken({ userId: user.id });
    res.status(201).json({ token, user: serializeUser(user) });
  })
);

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user || !user.passwordHash) {
      throw new ApiError(401, "Invalid email or password");
    }

    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) {
      throw new ApiError(401, "Invalid email or password");
    }

    const token = signAuthToken({ userId: user.id });
    res.json({ token, user: serializeUser(user) });
  })
);

const googleSchema = z.object({ idToken: z.string().min(10) });

router.post(
  "/google",
  asyncHandler(async (req, res) => {
    const { idToken } = googleSchema.parse(req.body);

    if (!googleClient || !env.googleClientId) {
      throw new ApiError(501, "Google sign-in is not configured on this server");
    }

    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: env.googleClientId,
    });
    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      throw new ApiError(401, "Invalid Google token");
    }

    const email = payload.email.toLowerCase();
    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name: payload.name ?? email.split("@")[0],
          avatarUrl: payload.picture,
          provider: "google",
          providerId: payload.sub,
          healthSyncToken: randomToken(16),
        },
      });
    } else if (user.provider !== "google") {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { provider: "google", providerId: payload.sub, avatarUrl: user.avatarUrl ?? payload.picture },
      });
    }

    const token = signAuthToken({ userId: user.id });
    res.json({ token, user: serializeUser(user) });
  })
);

const appleSchema = z.object({
  idToken: z.string().min(10),
  name: z.string().optional(),
});

router.post(
  "/apple",
  asyncHandler(async (req, res) => {
    const { idToken, name } = appleSchema.parse(req.body);

    if (!env.appleClientId) {
      throw new ApiError(501, "Sign in with Apple is not configured on this server");
    }

    const applePayload = await appleSignin.verifyIdToken(idToken, {
      audience: env.appleClientId,
      ignoreExpiration: false,
    });

    if (!applePayload.email) {
      throw new ApiError(401, "Apple did not provide an email for this account");
    }

    const email = applePayload.email.toLowerCase();
    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name: name?.trim() || email.split("@")[0],
          provider: "apple",
          providerId: applePayload.sub,
          healthSyncToken: randomToken(16),
        },
      });
    } else if (user.provider !== "apple") {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { provider: "apple", providerId: applePayload.sub },
      });
    }

    const token = signAuthToken({ userId: user.id });
    res.json({ token, user: serializeUser(user) });
  })
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) throw new ApiError(404, "User not found");
    res.json({ user: serializeUser(user) });
  })
);

export default router;
