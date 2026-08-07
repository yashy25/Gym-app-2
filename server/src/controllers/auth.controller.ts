import { Request, Response } from 'express';
import { z } from 'zod';
import { OAuth2Client } from 'google-auth-library';
import { prisma } from '../lib/prisma';
import { hashPassword, comparePassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { serializeUser } from '../utils/serialize';
import { HttpError } from '../utils/HttpError';
import { AuthedRequest } from '../middleware/auth';
import { env } from '../config/env';

const googleClient = env.googleClientId ? new OAuth2Client(env.googleClientId) : null;

const signupSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(72),
});

export async function signup(req: Request, res: Response) {
  const { name, email, password } = signupSchema.parse(req.body);

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    throw new HttpError(409, 'An account with that email already exists');
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { name, email: email.toLowerCase(), passwordHash },
  });

  const token = signToken({ userId: user.id });
  res.status(201).json({ token, user: serializeUser(user) });
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function login(req: Request, res: Response) {
  const { email, password } = loginSchema.parse(req.body);

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user || !user.passwordHash) {
    throw new HttpError(401, 'Invalid email or password');
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    throw new HttpError(401, 'Invalid email or password');
  }

  const token = signToken({ userId: user.id });
  res.json({ token, user: serializeUser(user) });
}

const googleSchema = z.object({
  idToken: z.string().min(1),
});

export async function googleAuth(req: Request, res: Response) {
  if (!googleClient) {
    throw new HttpError(501, 'Google sign-in is not configured on this server');
  }
  const { idToken } = googleSchema.parse(req.body);

  const ticket = await googleClient.verifyIdToken({ idToken, audience: env.googleClientId });
  const payload = ticket.getPayload();
  if (!payload?.email) {
    throw new HttpError(400, 'Could not verify Google account');
  }

  const email = payload.email.toLowerCase();
  let user = await prisma.user.findFirst({ where: { OR: [{ googleId: payload.sub }, { email }] } });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email,
        name: payload.name ?? email.split('@')[0],
        googleId: payload.sub,
        avatarUrl: payload.picture,
      },
    });
  } else if (!user.googleId) {
    user = await prisma.user.update({ where: { id: user.id }, data: { googleId: payload.sub } });
  }

  const token = signToken({ userId: user.id });
  res.json({ token, user: serializeUser(user) });
}

export async function me(req: AuthedRequest, res: Response) {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user) throw new HttpError(404, 'User not found');
  res.json({ user: serializeUser(user) });
}
