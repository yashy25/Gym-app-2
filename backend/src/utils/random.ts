import crypto from "crypto";

export function randomToken(bytes = 24): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export function randomInviteCode(): string {
  return crypto.randomBytes(4).toString("hex").toUpperCase();
}

export function dayKey(date: Date | string): Date {
  const d = new Date(date);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}
