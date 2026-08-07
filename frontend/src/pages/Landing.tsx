import { Link } from "react-router-dom";

const features = [
  { icon: "📋", title: "Collaborative workout plans", desc: "Build training splits together and share them instantly with your gym crew." },
  { icon: "✨", title: "AI-built workouts", desc: "Answer a few questions about your goals, stats, and equipment — get a tailored plan in seconds." },
  { icon: "📅", title: "Gym visit logging", desc: "Check in every session, track streaks, and see who from your crew showed up." },
  { icon: "🍽️", title: "Calorie tracker", desc: "Log meals, hit your macros, and track a calorie goal calculated from your stats." },
  { icon: "⌚", title: "Apple Health sync", desc: "Pull active calories burned from workouts straight from Apple Health." },
  { icon: "👥", title: "Gym crews", desc: "Create a group, invite your friends with a code, and train as a team." },
];

export function Landing() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-lg font-bold">P</div>
          <span className="text-xl font-bold">PeakForm</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium text-slate-300 hover:text-white">
            Log in
          </Link>
          <Link to="/signup" className="btn-primary">
            Get started
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-6 pb-20 pt-16 text-center">
        <h1 className="text-4xl font-extrabold leading-tight sm:text-6xl">
          Train together. <span className="text-brand-400">Track everything.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-300">
          Plan workouts with your gym crew, log every session, get an AI-built training plan tuned to your goals, and
          track calories — all in one professional, easy-to-use app.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link to="/signup" className="btn-primary px-6 py-3 text-base">
            Create your free account
          </Link>
          <Link to="/login" className="btn-secondary bg-transparent px-6 py-3 text-base !text-white !border-slate-600 hover:!bg-slate-800">
            I already have an account
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="mb-3 text-3xl">{f.icon}</div>
              <h3 className="mb-2 text-lg font-semibold">{f.title}</h3>
              <p className="text-sm text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-800 py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} PeakForm. Built for lifters who train together.
      </footer>
    </div>
  );
}
