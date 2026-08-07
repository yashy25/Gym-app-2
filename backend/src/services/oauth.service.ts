import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import jwksClient from "jwks-rsa";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";

const googleClient = new OAuth2Client(env.googleClientId);

export interface VerifiedOAuthUser {
  externalId: string;
  email: string;
  name: string;
  avatarUrl?: string;
}

export async function verifyGoogleIdToken(idToken: string): Promise<VerifiedOAuthUser> {
  if (!env.googleClientId) {
    throw new AppError("Google Sign-In is not configured on this server", 501);
  }
  const ticket = await googleClient.verifyIdToken({ idToken, audience: env.googleClientId });
  const payload = ticket.getPayload();
  if (!payload?.email) {
    throw new AppError("Google token did not include an email address", 400);
  }
  return {
    externalId: payload.sub,
    email: payload.email,
    name: payload.name ?? payload.email.split("@")[0],
    avatarUrl: payload.picture,
  };
}

const appleKeyClient = jwksClient({ jwksUri: "https://appleid.apple.com/auth/keys" });

function getAppleSigningKey(kid: string): Promise<string> {
  return new Promise((resolve, reject) => {
    appleKeyClient.getSigningKey(kid, (err, key) => {
      if (err || !key) return reject(err ?? new Error("Unknown Apple signing key"));
      resolve(key.getPublicKey());
    });
  });
}

export async function verifyAppleIdentityToken(
  identityToken: string,
  fullName?: string
): Promise<VerifiedOAuthUser> {
  if (!env.appleClientId) {
    throw new AppError("Sign in with Apple is not configured on this server", 501);
  }
  const decoded = jwt.decode(identityToken, { complete: true });
  if (!decoded || typeof decoded === "string" || !decoded.header.kid) {
    throw new AppError("Invalid Apple identity token", 400);
  }

  const publicKey = await getAppleSigningKey(decoded.header.kid);
  const payload = jwt.verify(identityToken, publicKey, {
    algorithms: ["RS256"],
    audience: env.appleClientId,
    issuer: "https://appleid.apple.com",
  }) as jwt.JwtPayload;

  if (!payload.sub) {
    throw new AppError("Apple token missing subject", 400);
  }

  const email = typeof payload.email === "string" ? payload.email : `${payload.sub}@privaterelay.appleid.com`;

  return {
    externalId: payload.sub,
    email,
    name: fullName?.trim() || email.split("@")[0],
  };
}
