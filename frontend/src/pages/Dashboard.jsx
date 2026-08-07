import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, CalendarCheck, Dumbbell, TrendingUp, Sparkles, Plus } from 'lucide-react';
import client from '../api/client';
import StatCard from '../components/ui/StatCard';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [calories, setCalories] = useState(null);
  const [plans, setPlans] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    client.get('/gym-logs/stats').then(({ data }) => setStats(data));
    client.get('/calories').then(({ data }) => setCalories(data.totals));
    client.get('/workout-plans').then(({ data }) => setPlans(data.plans.slice(0, 3)));
    client.get('/gym-logs').then(({ data }) => setLogs(data.logs.slice(0, 5)));
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="mt-1 text-sm text-ink-400">Here&apos;s how your training is going.</p>
        </div>
        <div className="flex gap-3">
          <Button as={Link} to="/gym-log" variant="secondary">
            <Plus size={16} /> Log a workout
          </Button>
          <Button as={Link} to="/ai-generator">
            <Sparkles size={16} /> Generate AI plan
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Current streak" value={`${stats?.currentStreakDays ?? '—'} days`} icon={TrendingUp} accent="energy" />
        <StatCard label="Workouts this week" value={stats?.workoutsThisWeek ?? '—'} icon={CalendarCheck} accent="brand" />
        <StatCard
          label="Calories today"
          value={calories ? `${calories.caloriesConsumed} / ${calories.dailyGoal}` : '—'}
          sub={calories ? `${Math.max(calories.dailyGoal - calories.caloriesConsumed, 0)} kcal remaining` : ''}
          icon={Flame}
          accent="energy"
        />
        <StatCard label="Total calories burned" value={stats?.totalCaloriesBurned ?? '—'} icon={Dumbbell} accent="accent" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-white">Your workout plans</h2>
            <Link to="/plans" className="text-sm text-brand-400 hover:text-brand-300">
              View all
            </Link>
          </div>
          {plans.length === 0 ? (
            <EmptyState
              title="No plans yet"
              description="Create one manually or let AI build one for you."
              action={
                <Button as={Link} to="/ai-generator" variant="accent">
                  <Sparkles size={16} /> Build my plan
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {plans.map((plan) => (
                <Link
                  key={plan._id}
                  to={`/plans/${plan._id}`}
                  className="flex items-center justify-between rounded-xl border border-ink-800 p-4 transition hover:border-brand-600/50 hover:bg-ink-800/40"
                >
                  <div>
                    <p className="font-medium text-ink-100">{plan.title}</p>
                    <p className="text-xs text-ink-500">
                      {plan.days?.length || 0} days/week · {plan.difficulty} · by {plan.createdBy?.name}
                    </p>
                  </div>
                  {plan.isAIGenerated && (
                    <span className="rounded-full bg-brand-500/15 px-2.5 py-1 text-xs font-medium text-brand-300">AI</span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-white">Recent activity</h2>
            <Link to="/gym-log" className="text-sm text-brand-400 hover:text-brand-300">
              View all
            </Link>
          </div>
          {logs.length === 0 ? (
            <EmptyState title="No check-ins yet" description="Log your next gym session to start a streak." />
          ) : (
            <ul className="space-y-3">
              {logs.map((log) => (
                <li key={log._id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="text-ink-100">{log.dayFocus || 'Workout'}</p>
                    <p className="text-xs text-ink-500">{new Date(log.date).toLocaleDateString()}</p>
                  </div>
                  <span className="text-xs text-energy-400">{log.caloriesBurned || 0} kcal</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-xl border border-dashed border-ink-800 p-6 text-center">
      <p className="font-medium text-ink-200">{title}</p>
      <p className="mt-1 text-sm text-ink-500">{description}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
