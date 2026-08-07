import { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";
import { hashPassword, comparePassword } from "../utils/password";
import { toPublicUser } from "../utils/serializers";
import { issueTokenPair, revokeRefreshToken } from "../services/auth.service";
import { verifyGoogleIdToken, verifyAppleIdentityToken } from "../services/oauth.service";
import {
  signupSchema,
  loginSchema,
  googleAuthSchema,
  appleAuthSchema,
  refreshSchema,
} from "../utils/validation";
import { verifyRefreshToken } from "../utils/jwt";
import { AuthProvider } from "@prisma/client";

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password } = signupSchema.parse(req.body);

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    throw new AppError("An account with that email already exists", 409);
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      name,
      email: email.toLowerCase(),
      passwordHash,
      authProvider: AuthProvider.LOCAL,
    },
  });

  const tokens = await issueTokenPair(user);
  res.status(201).json({ user: toPublicUser(user), ...tokens });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = loginSchema.parse(req.body);

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user || !user.passwordHash) {
    throw new AppError("Invalid email or password", 401);
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    throw new AppError("Invalid email or password", 401);
  }

  const tokens = await issueTokenPair(user);
  res.json({ user: toPublicUser(user), ...tokens });
});

export const googleAuth = asyncHandler(async (req: Request, res: Response) => {
  const { idToken } = googleAuthSchema.parse(req.body);
  const googleUser = await verifyGoogleIdToken(idToken);

  let user = await prisma.user.findUnique({ where: { googleId: googleUser.externalId } });
  if (!user) {
    user = await prisma.user.findUnique({ where: { email: googleUser.email.toLowerCase() } });
  }

  if (user) {
    if (!user.googleId) {
      user = await prisma.user.update({ where: { id: user.id }, data: { googleId: googleUser.externalId } });
    }
  } else {
    user = await prisma.user.create({
      data: {
        name: googleUser.name,
        email: googleUser.email.toLowerCase(),
        googleId: googleUser.externalId,
        avatarUrl: googleUser.avatarUrl,
        authProvider: AuthProvider.GOOGLE,
      },
    });
  }

  const tokens = await issueTokenPair(user);
  res.json({ user: toPublicUser(user), ...tokens });
});

export const appleAuth = asyncHandler(async (req: Request, res: Response) => {
  const { identityToken, fullName } = appleAuthSchema.parse(req.body);
  const appleUser = await verifyAppleIdentityToken(identityToken, fullName);

  let user = await prisma.user.findUnique({ where: { appleId: appleUser.externalId } });
  if (!user) {
    user = await prisma.user.findUnique({ where: { email: appleUser.email.toLowerCase() } });
  }

  if (user) {
    if (!user.appleId) {
      user = await prisma.user.update({ where: { id: user.id }, data: { appleId: appleUser.externalId } });
    }
  } else {
    user = await prisma.user.create({
      data: {
        name: appleUser.name,
        email: appleUser.email.toLowerCase(),
        appleId: appleUser.externalId,
        authProvider: AuthProvider.APPLE,
      },
    });
  }

  const tokens = await issueTokenPair(user);
  res.json({ user: toPublicUser(user), ...tokens });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = refreshSchema.parse(req.body);

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
  if (!stored || stored.revoked || stored.expiresAt < new Date()) {
    throw new AppError("Refresh token is no longer valid", 401);
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) {
    throw new AppError("User not found", 401);
  }

  await revokeRefreshToken(refreshToken);
  const tokens = await issueTokenPair(user);
  res.json({ user: toPublicUser(user), ...tokens });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = refreshSchema.parse(req.body);
  await revokeRefreshToken(refreshToken);
  res.status(204).send();
});
