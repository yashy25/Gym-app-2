import { Link } from "react-router-dom";
import { Logo } from "../components/Logo";
import { Button, Card } from "../components/ui";

const FEATURES = [
  {
    title: "Plan workouts together",
    description: "Build training splits with your gym buddies, share them instantly, and edit collaboratively in real time.",
    icon: "🤝",
  },
  {
    title: "AI-built programs",
    description: "Answer a few questions about your goals, body, and experience — get a personalized training plan in seconds.",
    icon: "✨",
  },
  {
    title: "Log every session",
    description: "Check in each day you train, track streaks, and see your consistency at a glance.",
    icon: "📅",
  },
  {
    title: "Built-in calorie tracker",
    description: "Log meals and macros, and see your target calories calculated from your goals automatically.",
    icon: "🍽️",
  },
  {
    title: "Apple Health sync",
    description: "Connect Apple Health to pull in active calories burned, workouts, and steps from your Apple Watch or iPhone.",
    icon: "⌚",
  },
  {
    title: "Friends & groups",
    description: "Add gym buddies, form training groups, and keep everyone accountable with shared plans.",
    icon: "👥",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-ink-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-semibold text-ink-600 hover:text-ink-900 px-3 py-2">
              Log in
            </Link>
            <Link to="/signup">
              <Button size="sm">Get started free</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 text-brand-700 text-xs font-semibold px-3 py-1 mb-6">
          Train smarter, together
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-ink-900 max-w-3xl mx-auto">
          Workout plans your whole gym crew can build together
        </h1>
        <p className="mt-5 text-lg text-ink-500 max-w-2xl mx-auto">
          Summit brings AI-generated training programs, collaborative plan sharing, gym check-ins, and calorie
          tracking into one clean workspace for you and your training partners.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/signup" className="w-full sm:w-auto">
            <Button size="lg" className="w-full">
              Create your free account
            </Button>
          </Link>
          <Link to="/login" className="w-full sm:w-auto">
            <Button size="lg" variant="secondary" className="w-full">
              I already have an account
            </Button>
          </Link>
        </div>
      </section>

      <section className="bg-ink-50 border-y border-ink-100">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => (
              <Card key={f.title} className="p-6">
                <div className="text-2xl mb-3">{f.icon}</div>
                <h3 className="font-semibold text-ink-900">{f.title}</h3>
                <p className="text-sm text-ink-500 mt-1.5 leading-relaxed">{f.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-6 py-20 text-center">
        <h2 className="text-3xl font-bold text-ink-900">Ready to plan your next session?</h2>
        <p className="mt-3 text-ink-500">It takes less than a minute to set up your account and invite your training partners.</p>
        <div className="mt-6">
          <Link to="/signup">
            <Button size="lg">Get started free</Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-ink-100 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-ink-400">
          <Logo iconOnly />
          <p>© {new Date().getFullYear()} Summit. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
