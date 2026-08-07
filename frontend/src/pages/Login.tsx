import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button, Card, Input, Label } from "../components/ui";
import { Logo } from "../components/Logo";
import { GoogleSignInButton } from "../components/GoogleSignInButton";
import { AppleSignInButton } from "../components/AppleSignInButton";
import { apiErrorMessage } from "../api/client";

export default function Login() {
  const { login, googleLogin, appleLogin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate("/app");
    } catch (err) {
      setError(apiErrorMessage(err, "Could not log in"));
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (fn: () => Promise<void>) => {
    setError(null);
    try {
      await fn();
      navigate("/app");
    } catch (err) {
      setError(apiErrorMessage(err, "Sign-in failed"));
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
          <h1 className="text-xl font-bold text-ink-900 text-center">Welcome back</h1>
          <p className="text-sm text-ink-500 text-center mt-1 mb-6">Log in to keep training with your crew.</p>

          <div className="space-y-3">
            <GoogleSignInButton onToken={(t) => handleOAuth(() => googleLogin(t))} />
            <AppleSignInButton onToken={(t) => handleOAuth(() => appleLogin(t))} />
          </div>

          <div className="flex items-center gap-3 my-6">
            <div className="h-px bg-ink-100 flex-1" />
            <span className="text-xs text-ink-400 font-medium">OR</span>
            <div className="h-px bg-ink-100 flex-1" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            </div>

            {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? "Logging in…" : "Log in"}
            </Button>
          </form>

          <p className="text-sm text-ink-500 text-center mt-6">
            Don't have an account?{" "}
            <Link to="/signup" className="font-semibold text-brand-600 hover:text-brand-700">
              Sign up
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
