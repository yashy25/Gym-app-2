import { useEffect } from "react";
import { useScript } from "./useScript";

declare global {
  interface Window {
    AppleID?: any;
  }
}

const APPLE_CLIENT_ID = import.meta.env.VITE_APPLE_CLIENT_ID as string | undefined;

interface Props {
  onCredential: (identityToken: string, fullName?: string) => void;
}

export function AppleSignInButton({ onCredential }: Props) {
  const status = useScript("https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js");

  useEffect(() => {
    if (status !== "ready" || !APPLE_CLIENT_ID) return;

    window.AppleID?.auth.init({
      clientId: APPLE_CLIENT_ID,
      scope: "name email",
      redirectURI: window.location.origin,
      usePopup: true,
    });

    const handler = (event: any) => {
      const identityToken = event.detail?.authorization?.id_token;
      const givenName = event.detail?.user?.name?.firstName;
      const familyName = event.detail?.user?.name?.lastName;
      const fullName = [givenName, familyName].filter(Boolean).join(" ") || undefined;
      if (identityToken) onCredential(identityToken, fullName);
    };

    document.addEventListener("AppleIDSignInOnSuccess", handler);
    return () => document.removeEventListener("AppleIDSignInOnSuccess", handler);
  }, [status, onCredential]);

  const handleClick = async () => {
    if (!APPLE_CLIENT_ID || !window.AppleID) return;
    try {
      await window.AppleID.auth.signIn();
    } catch {
      // user cancelled or popup blocked
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!APPLE_CLIENT_ID}
      className="btn-secondary w-full !bg-black !text-white !border-black hover:!bg-slate-800 disabled:!bg-slate-200 disabled:!text-slate-500 disabled:!border-slate-200"
      title={!APPLE_CLIENT_ID ? "Set VITE_APPLE_CLIENT_ID to enable Sign in with Apple" : undefined}
    >
      <AppleIcon /> Continue with Apple
    </button>
  );
}

function AppleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M16.365 1.43c0 1.14-.42 2.06-1.26 2.9-.9.98-2.06 1.55-3.19 1.46a3.6 3.6 0 0 1-.03-.44c0-1.08.5-2.15 1.28-2.9C13.98.65 15.2.02 16.24 0c.06.16.1.32.12.43zm4.15 16.44c-.4.9-.88 1.75-1.44 2.55-.78 1.12-1.66 2.5-3.14 2.53-1.4.03-1.83-.85-3.42-.85-1.6 0-2.08.83-3.4.87-1.44.05-2.53-1.2-3.32-2.32-1.8-2.6-3.19-7.35-1.33-10.56.92-1.6 2.58-2.6 4.38-2.63 1.37-.03 2.66.9 3.5.9.83 0 2.39-1.11 4.03-.95.69.03 2.61.28 3.85 2.1-.1.06-2.3 1.32-2.28 3.95.03 3.14 2.8 4.19 2.83 4.2-.03.09-.44 1.5-1.46 3.21z" />
    </svg>
  );
}
