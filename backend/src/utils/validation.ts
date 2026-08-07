import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const googleAuthSchema = z.object({
  idToken: z.string().min(10),
});

export const appleAuthSchema = z.object({
  identityToken: z.string().min(10),
  fullName: z.string().optional(),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});
