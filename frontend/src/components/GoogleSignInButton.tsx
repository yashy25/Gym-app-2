import { useEffect, useRef } from "react";
import { useScript } from "../hooks/useScript";
import { Button } from "./ui";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
          prompt: () => void;
        };
      };
    };
  }
}

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

export function GoogleSignInButton({ onToken, disabledLabel = "Continue with Google" }: { onToken: (idToken: string) => void; disabledLabel?: string }) {
  const status = useScript("https://accounts.google.com/gsi/client");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status !== "ready" || !GOOGLE_CLIENT_ID || !window.google || !containerRef.current) return;

    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (response) => onToken(response.credential),
    });
    window.google.accounts.id.renderButton(containerRef.current, {
      theme: "outline",
      size: "large",
      width: 320,
      shape: "pill",
      text: "continue_with",
    });
  }, [status, onToken]);

  if (!GOOGLE_CLIENT_ID) {
    return (
      <Button type="button" variant="secondary" size="lg" className="w-full" disabled title="Set VITE_GOOGLE_CLIENT_ID to enable Google sign-in">
        <GoogleIcon />
        {disabledLabel}
      </Button>
    );
  }

  return <div ref={containerRef} className="w-full flex justify-center [&>div]:w-full" />;
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.4 29.3 35 24 35c-6.1 0-11-4.9-11-11s4.9-11 11-11c2.8 0 5.3 1 7.3 2.7l6-6C33.5 6.5 29 4.5 24 4.5 13.2 4.5 4.5 13.2 4.5 24S13.2 43.5 24 43.5 43.5 34.8 43.5 24c0-1.2-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c2.8 0 5.3 1 7.3 2.7l6-6C33.5 6.5 29 4.5 24 4.5c-7.5 0-14 4.2-17.7 10.2z" />
      <path fill="#4CAF50" d="M24 43.5c5 0 9.5-1.9 12.9-5l-6-5c-1.9 1.5-4.4 2.5-6.9 2.5-5.3 0-9.7-3.5-11.2-8.3l-6.5 5C9.9 39.3 16.4 43.5 24 43.5z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.7l6 5c-.4.4 6.5-4.7 6.5-14.7 0-1.2-.1-2.4-.4-3.5z" />
    </svg>
  );
}
