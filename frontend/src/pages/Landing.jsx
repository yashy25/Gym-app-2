import { Link } from 'react-router-dom';
import { Dumbbell, Users, Sparkles, CalendarCheck, Apple, HeartPulse, ArrowRight } from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const FEATURES = [
  { icon: Users, title: 'Train with your crew', text: 'Build workout plans together and share them instantly with your gym friends.' },
  { icon: Sparkles, title: 'AI-crafted programs', text: 'Answer a few questions about your goals, weight, and age — get a personalized plan in seconds.' },
  { icon: CalendarCheck, title: 'Gym log & streaks', text: 'Check in every session, track your streak, and see your crew\'s activity feed.' },
  { icon: Apple, title: 'Calorie tracker', text: 'Log meals with smart food suggestions and stay on top of your daily macros.' },
  { icon: HeartPulse, title: 'Apple Health sync', text: 'Bring in calories burned from your workouts to keep your numbers accurate.' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-ink-950 text-ink-100">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600">
            <Dumbbell size={18} className="text-white" />
          </div>
          <span className="text-lg font-semibold">GymBuddy</span>
        </div>
        <div className="flex items-center gap-3">
          <Button as={Link} to="/login" variant="ghost">
            Log in
          </Button>
          <Button as={Link} to="/signup">
            Get started
          </Button>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <span className="rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-300">
          Built for gym crews
        </span>
        <h1 className="mt-6 text-4xl font-bold leading-tight text-white sm:text-5xl">
          Plan, share, and track workouts <span className="text-brand-400">with your gym buddies</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-ink-400">
          GymBuddy lets you build and share training plans with friends, log every session, get an AI-generated
          program tailored to you, and track calories in and out — all in one place.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button as={Link} to="/signup" className="px-6 py-3 text-base">
            Create free account <ArrowRight size={16} />
          </Button>
          <Button as={Link} to="/login" variant="secondary" className="px-6 py-3 text-base">
            I already have an account
          </Button>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-6 pb-24 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <Card key={title} className="p-6">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400">
              <Icon size={20} />
            </div>
            <h3 className="font-semibold text-ink-100">{title}</h3>
            <p className="mt-2 text-sm text-ink-500">{text}</p>
          </Card>
        ))}
      </section>

      <footer className="border-t border-ink-800 py-8 text-center text-xs text-ink-600">
        &copy; {new Date().getFullYear()} GymBuddy. All rights reserved.
      </footer>
    </div>
  );
}
