import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Dumbbell, Users, Sparkles, Apple } from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { apiErrorMessage } from "../api/client";

export default function Login() {
  const { user, login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Unable to log in"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-ink-950 p-10 text-white lg:flex">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600">
            <Dumbbell size={18} />
          </div>
          <span className="text-lg font-bold">PeakForm</span>
        </div>

        <div className="max-w-md space-y-8">
          <h1 className="text-3xl font-bold leading-tight">
            Train with your crew. Track every rep. Never miss a day.
          </h1>
          <div className="space-y-5">
            <Feature icon={<Users size={18} />} title="Plan together">
              Build workout plans with your gym buddies and share them instantly.
            </Feature>
            <Feature icon={<Sparkles size={18} />} title="AI-personalized coaching">
              Answer a few questions and get a plan tailored to your goals.
            </Feature>
            <Feature icon={<Apple size={18} />} title="Calories &amp; Apple Health">
              Track meals and sync calories burned from Apple Health.
            </Feature>
          </div>
        </div>

        <p className="text-xs text-ink-400">&copy; {new Date().getFullYear()} PeakForm. All rights reserved.</p>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
                <Dumbbell size={18} />
              </div>
              <span className="text-lg font-bold text-ink-900">PeakForm</span>
            </div>
          </div>

          <h2 className="page-title">Welcome back</h2>
          <p className="mt-1 text-sm text-ink-500">Log in to continue your training.</p>

          <div className="mt-6">
            <GoogleLogin
              onSuccess={async (credential) => {
                if (!credential.credential) return;
                try {
                  await loginWithGoogle(credential.credential);
                  navigate("/");
                } catch (err) {
                  toast.error(apiErrorMessage(err, "Google sign-in failed"));
                }
              }}
              onError={() => toast.error("Google sign-in failed")}
              width="100%"
              text="signin_with"
            />
          </div>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-ink-200" />
            <span className="text-xs font-medium uppercase text-ink-400">or</span>
            <div className="h-px flex-1 bg-ink-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                required
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                required
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? "Logging in..." : "Log in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-500">
            Don't have an account?{" "}
            <Link to="/signup" className="font-semibold text-brand-600 hover:text-brand-700">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function Feature({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
        {icon}
      </div>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-ink-300">{children}</p>
      </div>
    </div>
  );
}
