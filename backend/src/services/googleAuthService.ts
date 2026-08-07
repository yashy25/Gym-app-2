import { OAuth2Client } from "google-auth-library";
import { env } from "../config/env";
import { ApiError } from "../middleware/errorHandler";

const client = env.googleClientId ? new OAuth2Client(env.googleClientId) : null;

export interface GoogleProfile {
  googleId: string;
  email: string;
  name: string;
  avatarUrl?: string;
}

/** Verifies a Google Identity Services ID token sent from the frontend sign-in button. */
export async function verifyGoogleIdToken(idToken: string): Promise<GoogleProfile> {
  if (!client) {
    throw new ApiError(500, "Google sign-in is not configured on the server");
  }

  const ticket = await client.verifyIdToken({
    idToken,
    audience: env.googleClientId,
  });

  const payload = ticket.getPayload();
  if (!payload || !payload.email) {
    throw new ApiError(401, "Invalid Google token");
  }

  return {
    googleId: payload.sub,
    email: payload.email,
    name: payload.name ?? payload.email.split("@")[0],
    avatarUrl: payload.picture,
  };
}
