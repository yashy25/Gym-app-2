import { ReactNode } from 'react';
import { IconDumbbell, IconUsers, IconSparkles, IconFlame } from './icons';

export default function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-ink-950">
              <IconDumbbell className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">SweatSync</span>
          </div>
          <h1 className="text-2xl font-bold text-white">{title}</h1>
          <p className="mt-2 text-sm text-ink-400">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-900 via-ink-900 to-ink-950 lg:flex lg:flex-col lg:justify-center lg:px-16">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-brand-600/10 blur-3xl" />
        <div className="relative">
          <h2 className="text-3xl font-bold leading-tight text-white">
            Train with your crew.
            <br />
            Track every rep.
          </h2>
          <p className="mt-4 max-w-md text-ink-300">
            Build workout plans together, log every gym session, get an AI coach tailored to your goals, and keep
            calories in check — all in one place.
          </p>
          <div className="mt-10 grid max-w-md grid-cols-1 gap-4">
            <Feature icon={IconUsers} title="Shared plans" desc="Invite your gym buddies with a code and train from the same plan." />
            <Feature icon={IconSparkles} title="AI workout coach" desc="Answer a few questions and get a plan built around your goals." />
            <Feature icon={IconFlame} title="Calories & Apple Health" desc="Log food, log burn, and import Apple Health workout data." />
          </div>
        </div>
      </div>
    </div>
  );
}

function Feature({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) {
  return (
    <div className="flex gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
      <Icon className="h-5 w-5 shrink-0 text-brand-400" />
      <div>
        <p className="font-semibold text-white">{title}</p>
        <p className="text-sm text-ink-400">{desc}</p>
      </div>
    </div>
  );
}
