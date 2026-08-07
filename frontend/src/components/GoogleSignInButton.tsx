import { useEffect, useRef } from "react";

interface Props {
  onToken: (idToken: string) => void;
  text?: "signin_with" | "signup_with";
}

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export function GoogleSignInButton({ onToken, text = "signin_with" }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !containerRef.current) return;

    let cancelled = false;

    const render = () => {
      if (cancelled || !window.google || !containerRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => onToken(response.credential),
      });
      window.google.accounts.id.renderButton(containerRef.current, {
        theme: "outline",
        size: "large",
        width: 320,
        text,
        shape: "pill",
      });
    };

    if (window.google) {
      render();
    } else {
      const interval = setInterval(() => {
        if (window.google) {
          clearInterval(interval);
          render();
        }
      }, 200);
      return () => clearInterval(interval);
    }

    return () => {
      cancelled = true;
    };
  }, [onToken, text]);

  if (!GOOGLE_CLIENT_ID) {
    return (
      <button type="button" disabled className="btn-secondary w-full" title="Set VITE_GOOGLE_CLIENT_ID to enable">
        <GoogleIcon /> Continue with Google
      </button>
    );
  }

  return <div ref={containerRef} className="flex justify-center" />;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.28 1.48-1.13 2.73-2.4 3.58v2.98h3.88c2.27-2.09 3.54-5.17 3.54-8.8Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.88-2.98c-1.08.72-2.45 1.15-4.05 1.15-3.11 0-5.74-2.1-6.68-4.92H1.32v3.09C3.29 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.32 14.35A7.2 7.2 0 0 1 4.94 12c0-.82.14-1.61.38-2.35V6.56H1.32A11.97 11.97 0 0 0 0 12c0 1.93.46 3.76 1.32 5.44l4-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.94 1.19 15.24 0 12 0 7.31 0 3.29 2.7 1.32 6.56l4 3.09C6.26 6.85 8.89 4.75 12 4.75Z"
      />
    </svg>
  );
}
