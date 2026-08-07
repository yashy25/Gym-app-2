import { randomBytes } from "crypto";

export function generateApiKey(): string {
  return `gym_${randomBytes(24).toString("hex")}`;
}
