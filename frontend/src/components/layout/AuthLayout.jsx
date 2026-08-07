import { Dumbbell, Sparkles, Users, HeartPulse } from 'lucide-react';

const FEATURES = [
  { icon: Users, text: 'Build workout plans with your gym crew and keep everyone accountable' },
  { icon: Sparkles, text: 'Get an AI-crafted program tailored to your goals, body stats, and equipment' },
  { icon: HeartPulse, text: 'Sync Apple Health to track calories burned automatically' },
];

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen bg-ink-950 text-ink-100">
      <div className="hidden w-1/2 flex-col justify-between bg-gradient-to-br from-brand-900 via-ink-950 to-ink-950 p-12 lg:flex">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600">
            <Dumbbell size={22} className="text-white" />
          </div>
          <span className="text-xl font-semibold">GymBuddy</span>
        </div>

        <div>
          <h1 className="text-4xl font-bold leading-tight text-white">
            Train together.
            <br />
            Track everything.
            <br />
            <span className="text-brand-400">Never skip leg day.</span>
          </h1>
          <div className="mt-10 space-y-5">
            {FEATURES.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <Icon size={16} className="text-brand-300" />
                </div>
                <p className="text-sm text-ink-300">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-ink-500">&copy; {new Date().getFullYear()} GymBuddy. Built for lifters, by lifters.</p>
      </div>

      <div className="flex w-full flex-col items-center justify-center px-6 py-12 lg:w-1/2">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600">
              <Dumbbell size={18} className="text-white" />
            </div>
            <span className="text-lg font-semibold">GymBuddy</span>
          </div>
          <h2 className="text-2xl font-semibold text-white">{title}</h2>
          {subtitle && <p className="mt-1.5 text-sm text-ink-400">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
