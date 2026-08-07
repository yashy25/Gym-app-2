import { User } from "@prisma/client";

export function serializeUser(user: User) {
  const { passwordHash, healthSyncToken, ...safe } = user;
  return safe;
}

export type SafeUser = ReturnType<typeof serializeUser>;
