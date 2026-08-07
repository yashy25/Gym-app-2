import { GoogleLogin } from '@react-oauth/google';
import { IconGoogle } from './icons';

const isConfigured = !!(import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined);

export default function GoogleAuthButton({
  onToken,
  label,
}: {
  onToken: (idToken: string) => void;
  label: string;
}) {
  if (!isConfigured) {
    return (
      <button
        type="button"
        disabled
        title="Google sign-in isn't configured for this deployment yet (set VITE_GOOGLE_CLIENT_ID)"
        className="btn-secondary w-full"
      >
        <IconGoogle className="h-4 w-4" /> {label}
      </button>
    );
  }

  return (
    <div className="flex w-full justify-center [&>div]:w-full [&_iframe]:!w-full">
      <GoogleLogin
        onSuccess={(cred) => cred.credential && onToken(cred.credential)}
        onError={() => console.error('Google sign-in failed')}
        width="100%"
        text={label.toLowerCase().includes('up') ? 'signup_with' : 'signin_with'}
        theme="filled_black"
        shape="pill"
      />
    </div>
  );
}
