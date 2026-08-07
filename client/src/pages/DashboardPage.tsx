import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { GymStats, CalorieSummary, WorkoutPlan } from '../types';
import { todayKey } from '../utils/date';
import StatCard from '../components/StatCard';
import Spinner from '../components/Spinner';
import { IconFlame, IconCalendarCheck, IconClipboard, IconSparkles, IconUsers } from '../components/icons';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<GymStats | null>(null);
  const [calorieSummary, setCalorieSummary] = useState<CalorieSummary | null>(null);
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [statsRes, calRes, plansRes] = await Promise.all([
          api.get('/logs/stats'),
          api.get('/calories/summary', { params: { date: todayKey() } }),
          api.get('/plans'),
        ]);
        setStats(statsRes.data);
        setCalorieSummary(calRes.data);
        setPlans(plansRes.data.plans);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  const firstName = user?.name.split(' ')[0];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Welcome back, {firstName}</h1>
        <p className="mt-1 text-ink-400">Here's where things stand today.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={IconCalendarCheck} label="Current streak" value={`${stats?.currentStreak ?? 0} days`} accent="brand" />
        <StatCard icon={IconClipboard} label="Visits this week" value={stats?.visitsThisWeek ?? 0} accent="blue" />
        <StatCard
          icon={IconFlame}
          label="Calories today"
          value={calorieSummary?.consumed ?? 0}
          sub={calorieSummary?.goal ? `Goal: ${calorieSummary.goal} kcal` : 'Set a goal in Profile'}
          accent="amber"
        />
        <StatCard icon={IconUsers} label="Active plans" value={plans.length} accent="rose" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-white">Your workout plans</h2>
            <Link to="/plans" className="text-sm font-medium text-brand-400 hover:text-brand-300">View all</Link>
          </div>
          {plans.length === 0 ? (
            <EmptyPlans />
          ) : (
            <div className="space-y-3">
              {plans.slice(0, 4).map((plan) => (
                <Link
                  key={plan.id}
                  to={`/plans/${plan.id}`}
                  className="flex items-center justify-between rounded-xl border border-ink-800 bg-ink-900/40 p-4 transition hover:border-brand-500/40"
                >
                  <div>
                    <p className="font-medium text-white">{plan.name}</p>
                    <p className="text-sm text-ink-400">{plan._count?.days ?? 0} day split &middot; {plan._count?.members ?? 1} member(s)</p>
                  </div>
                  {plan.isAiGenerated && (
                    <span className="flex items-center gap-1 rounded-full bg-brand-500/15 px-2.5 py-1 text-xs font-medium text-brand-400">
                      <IconSparkles className="h-3.5 w-3.5" /> AI
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="mb-4 font-semibold text-white">Quick actions</h2>
          <div className="space-y-3">
            <Link to="/log" className="btn-primary w-full">Log today's visit</Link>
            <Link to="/ai-generator" className="btn-secondary w-full">Generate AI workout</Link>
            <Link to="/calories" className="btn-secondary w-full">Log a meal</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyPlans() {
  return (
    <div className="rounded-xl border border-dashed border-ink-700 p-8 text-center">
      <p className="text-ink-300">You don't have any workout plans yet.</p>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        <Link to="/plans/new" className="btn-primary">Create a plan</Link>
        <Link to="/ai-generator" className="btn-secondary">Let AI build one</Link>
      </div>
    </div>
  );
}
