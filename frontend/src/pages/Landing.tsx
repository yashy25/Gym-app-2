import { Link } from "react-router-dom";

const FEATURES = [
  {
    icon: "🤝",
    title: "Plan workouts together",
    body: "Build training splits with your gym friends, share them with your crew, and stay in sync on every session.",
  },
  {
    icon: "✨",
    title: "AI-built training plans",
    body: "Answer a few questions about your goals, experience, and equipment — get a personalized plan in seconds.",
  },
  {
    icon: "📅",
    title: "Log every gym day",
    body: "Check in when you train, track streaks, and see your consistency over time.",
  },
  {
    icon: "🍎",
    title: "Calorie & macro tracking",
    body: "Log meals, hit your protein targets, and see BMR/TDEE estimates tailored to your stats.",
  },
  {
    icon: "❤️",
    title: "Apple Health sync",
    body: "Bring in calories burned from your workouts on Apple Watch and the Health app.",
  },
  {
    icon: "🔐",
    title: "Secure sign-in",
    body: "Sign up with email or one tap with Google — your data is encrypted and yours alone.",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white font-bold">P</div>
          <span className="text-lg font-bold text-ink-900">PeakTogether</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-ghost">
            Log in
          </Link>
          <Link to="/signup" className="btn-primary">
            Get started free
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 pb-20 pt-12 text-center sm:pt-20">
        <p className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700 ring-1 ring-inset ring-brand-200">
          Built for training partners
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight text-ink-900 sm:text-6xl">
          Train together.
          <br className="hidden sm:block" /> Track everything.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
          PeakTogether helps you and your gym friends build workout plans as a team, log every session, hit your
          calorie goals, and generate an AI-powered training plan tailored to you.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link to="/signup" className="btn-primary px-8 py-3 text-base">
            Create your free account
          </Link>
          <Link to="/login" className="btn-secondary px-8 py-3 text-base">
            I already have an account
          </Link>
        </div>
      </section>

      <section className="border-y border-slate-100 bg-slate-50">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-ink-900">Everything your gym crew needs</h2>
            <p className="mt-3 text-slate-600">
              One place to plan, share, log, and track — so nobody in the group falls off.
            </p>
          </div>
          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="card">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-xl">
                  {f.icon}
                </div>
                <h3 className="text-base font-semibold text-ink-900">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h2 className="text-3xl font-bold text-ink-900">Ready to train with your crew?</h2>
        <p className="mt-3 text-slate-600">Free to join. Invite your gym buddies in a couple of clicks.</p>
        <Link to="/signup" className="btn-primary mt-8 inline-flex px-8 py-3 text-base">
          Get started
        </Link>
      </section>

      <footer className="border-t border-slate-100 py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} PeakTogether. All rights reserved.
      </footer>
    </div>
  );
}
