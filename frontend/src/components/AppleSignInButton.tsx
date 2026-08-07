import { useEffect } from "react";
import { useScript } from "../hooks/useScript";
import { Button } from "./ui";

declare global {
  interface Window {
    AppleID?: {
      auth: {
        init: (config: {
          clientId: string;
          scope: string;
          redirectURI: string;
          usePopup: boolean;
        }) => void;
        signIn: () => Promise<{ authorization: { id_token: string; code: string } }>;
      };
    };
  }
}

const APPLE_CLIENT_ID = import.meta.env.VITE_APPLE_CLIENT_ID as string | undefined;
const APPLE_REDIRECT_URI = (import.meta.env.VITE_APPLE_REDIRECT_URI as string | undefined) ?? window.location.origin;

export function AppleSignInButton({ onToken }: { onToken: (idToken: string) => void }) {
  const status = useScript("https://appleid.cdn-apple.com/appleauthjs/1/en_US/appleid.auth.js");

  useEffect(() => {
    if (status !== "ready" || !APPLE_CLIENT_ID || !window.AppleID) return;
    window.AppleID.auth.init({
      clientId: APPLE_CLIENT_ID,
      scope: "name email",
      redirectURI: APPLE_REDIRECT_URI,
      usePopup: true,
    });
  }, [status]);

  const handleClick = async () => {
    if (!window.AppleID) return;
    try {
      const res = await window.AppleID.auth.signIn();
      onToken(res.authorization.id_token);
    } catch (err) {
      console.error("Apple sign-in was cancelled or failed", err);
    }
  };

  return (
    <Button
      type="button"
      variant="secondary"
      size="lg"
      className="w-full bg-black text-white border-black hover:bg-ink-900"
      onClick={handleClick}
      disabled={!APPLE_CLIENT_ID}
      title={!APPLE_CLIENT_ID ? "Set VITE_APPLE_CLIENT_ID to enable Sign in with Apple" : undefined}
    >
      <AppleIcon />
      Continue with Apple
    </Button>
  );
}

function AppleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M16.365 1.43c0 1.14-.462 2.096-1.244 2.807-.85.78-2.11 1.34-3.24 1.24-.13-1.09.42-2.17 1.18-2.87.85-.78 2.28-1.36 3.3-1.18zM20.7 17.2c-.4.94-.88 1.85-1.5 2.71-.85 1.16-1.72 2.32-3.11 2.34-1.37.02-1.81-.81-3.37-.81-1.56 0-2.05.79-3.34.83-1.34.04-2.36-1.25-3.22-2.4-1.75-2.36-3.1-6.68-1.3-9.6.9-1.45 2.5-2.37 4.23-2.4 1.34-.02 2.6.9 3.42.9.82 0 2.35-1.11 3.96-.95.67.03 2.56.27 3.78 2.03-.1.06-2.25 1.31-2.23 3.9.03 3.1 2.72 4.13 2.75 4.15z" />
    </svg>
  );
}
