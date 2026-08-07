import { User } from '@prisma/client';

export function serializeUser(user: User) {
  const { passwordHash, googleId, ...safe } = user;
  return safe;
}
