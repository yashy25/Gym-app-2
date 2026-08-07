import { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../utils/jwt";
import { AppError } from "../utils/AppError";
import { prisma } from "../config/prisma";

export interface AuthedRequest extends Request {
  userId?: string;
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next(new AppError("Authentication required", 401));
  }
  const token = header.slice("Bearer ".length);
  try {
    const payload = verifyAccessToken(token);
    req.userId = payload.sub;
    next();
  } catch {
    next(new AppError("Invalid or expired token", 401));
  }
}

export async function requireApiKey(req: AuthedRequest, res: Response, next: NextFunction) {
  const key = req.headers["x-api-key"];
  if (!key || typeof key !== "string") {
    return next(new AppError("API key required", 401));
  }
  const record = await prisma.apiKey.findUnique({ where: { key } });
  if (!record) {
    return next(new AppError("Invalid API key", 401));
  }
  req.userId = record.userId;
  prisma.apiKey.update({ where: { id: record.id }, data: { lastUsedAt: new Date() } }).catch(() => undefined);
  next();
}
