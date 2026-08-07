import { OAuth2Client } from "google-auth-library";
import { env } from "../config/env";
import { badRequest } from "../utils/httpError";

const client = env.googleClientId ? new OAuth2Client(env.googleClientId) : null;

export interface GoogleProfile {
  googleId: string;
  email: string;
  name: string;
  avatarUrl?: string;
}

export async function verifyGoogleIdToken(idToken: string): Promise<GoogleProfile> {
  if (!client) {
    throw badRequest("Google sign-in is not configured. Set GOOGLE_CLIENT_ID on the server.");
  }

  const ticket = await client.verifyIdToken({
    idToken,
    audience: env.googleClientId,
  });

  const payload = ticket.getPayload();
  if (!payload || !payload.sub || !payload.email) {
    throw badRequest("Invalid Google token");
  }

  return {
    googleId: payload.sub,
    email: payload.email,
    name: payload.name ?? payload.email.split("@")[0],
    avatarUrl: payload.picture,
  };
}
