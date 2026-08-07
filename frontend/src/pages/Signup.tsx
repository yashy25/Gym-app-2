import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button, Card, Input, Label } from "../components/ui";
import { Logo } from "../components/Logo";
import { GoogleSignInButton } from "../components/GoogleSignInButton";
import { AppleSignInButton } from "../components/AppleSignInButton";
import { apiErrorMessage } from "../api/client";

export default function Signup() {
  const { signup, googleLogin, appleLogin } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setLoading(true);
    try {
      await signup(name, email, password);
      navigate("/app/onboarding");
    } catch (err) {
      setError(apiErrorMessage(err, "Could not create your account"));
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (fn: () => Promise<void>) => {
    setError(null);
    try {
      await fn();
      navigate("/app/onboarding");
    } catch (err) {
      setError(apiErrorMessage(err, "Sign-up failed"));
    }
  };

  return (
    <div className="min-h-screen bg-ink-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          <Link to="/">
            <Logo />
          </Link>
        </div>
        <Card className="p-8">
          <h1 className="text-xl font-bold text-ink-900 text-center">Create your account</h1>
          <p className="text-sm text-ink-500 text-center mt-1 mb-6">Join your training partners on Summit.</p>

          <div className="space-y-3">
            <GoogleSignInButton onToken={(t) => handleOAuth(() => googleLogin(t))} disabledLabel="Sign up with Google" />
            <AppleSignInButton onToken={(t) => handleOAuth(() => appleLogin(t))} />
          </div>

          <div className="flex items-center gap-3 my-6">
            <div className="h-px bg-ink-100 flex-1" />
            <span className="text-xs text-ink-400 font-medium">OR</span>
            <div className="h-px bg-ink-100 flex-1" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Full name</Label>
              <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Jordan Lee" />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
              />
            </div>

            {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? "Creating account…" : "Create account"}
            </Button>
          </form>

          <p className="text-xs text-ink-400 text-center mt-4">
            By signing up, you agree to train hard and spot your friends.
          </p>

          <p className="text-sm text-ink-500 text-center mt-6">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Log in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
