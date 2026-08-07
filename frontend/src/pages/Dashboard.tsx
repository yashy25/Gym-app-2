import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import * as checkinsApi from "../api/checkins";
import * as workoutsApi from "../api/workouts";
import * as nutritionApi from "../api/nutrition";
import { WorkoutPlan } from "../types";

export function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<{ currentStreak: number; totalCheckIns: number; last30Days: number } | null>(null);
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [calories, setCalories] = useState<{ calories: number } | null>(null);
  const [goal, setGoal] = useState<number | null>(null);
  const [checkingIn, setCheckingIn] = useState(false);
  const [checkedInToday, setCheckedInToday] = useState(false);

  useEffect(() => {
    checkinsApi.getCheckInStats().then(setStats).catch(() => undefined);
    workoutsApi.listPlans().then((p) => setPlans(p.slice(0, 3))).catch(() => undefined);
    const today = new Date().toISOString().slice(0, 10);
    nutritionApi.listEntries(today).then((d) => setCalories(d.totals)).catch(() => undefined);
    nutritionApi.getCalorieGoal().then((d) => setGoal(d.dailyCalorieGoal)).catch(() => undefined);
  }, []);

  const handleCheckIn = async () => {
    setCheckingIn(true);
    try {
      await checkinsApi.createCheckIn({});
      setCheckedInToday(true);
      const s = await checkinsApi.getCheckInStats();
      setStats(s);
    } finally {
      setCheckingIn(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-title">Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
        <p className="text-slate-500">Here's where things stand today.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Current streak" value={`${stats?.currentStreak ?? "–"} days`} accent="text-brand-600" />
        <StatCard label="Check-ins (30 days)" value={`${stats?.last30Days ?? "–"}`} accent="text-accent-600" />
        <StatCard label="Total check-ins" value={`${stats?.totalCheckIns ?? "–"}`} accent="text-slate-700" />
        <StatCard
          label="Calories today"
          value={calories ? `${calories.calories}${goal ? ` / ${goal}` : ""}` : "–"}
          accent="text-orange-600"
        />
      </div>

      <div className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Log today's session</h2>
            <p className="text-sm text-slate-500">Keep your streak alive — check in once you've hit the gym.</p>
          </div>
          <button onClick={handleCheckIn} disabled={checkingIn || checkedInToday} className="btn-primary">
            {checkedInToday ? "Checked in ✓" : checkingIn ? "Logging…" : "Check in now"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent workout plans</h2>
            <Link to="/app/plans" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
              View all
            </Link>
          </div>
          {plans.length === 0 ? (
            <EmptyState text="No workout plans yet." actionLabel="Create a plan" to="/app/plans" />
          ) : (
            <ul className="space-y-3">
              {plans.map((p) => (
                <li key={p.id}>
                  <Link to={`/app/plans/${p.id}`} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 hover:border-brand-300 hover:bg-brand-50/40">
                    <div>
                      <p className="font-medium text-slate-900">{p.name}</p>
                      <p className="text-xs text-slate-500">
                        {p.days.length} day{p.days.length === 1 ? "" : "s"} {p.isAiGenerated && "· AI generated"}
                      </p>
                    </div>
                    <span className="text-slate-400">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-6">
          <h2 className="mb-4 text-lg font-semibold">Quick actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <QuickAction to="/app/ai-generator" icon="✨" label="Generate AI plan" />
            <QuickAction to="/app/plans" icon="📋" label="New workout plan" />
            <QuickAction to="/app/groups" icon="👥" label="Invite your crew" />
            <QuickAction to="/app/calories" icon="🍽️" label="Log a meal" />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="card p-5">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${accent}`}>{value}</p>
    </div>
  );
}

function EmptyState({ text, actionLabel, to }: { text: string; actionLabel: string; to: string }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center">
      <p className="mb-3 text-sm text-slate-500">{text}</p>
      <Link to={to} className="btn-primary">
        {actionLabel}
      </Link>
    </div>
  );
}

function QuickAction({ to, icon, label }: { to: string; icon: string; label: string }) {
  return (
    <Link to={to} className="flex flex-col items-center gap-2 rounded-lg border border-slate-200 p-4 text-center hover:border-brand-300 hover:bg-brand-50/40">
      <span className="text-2xl">{icon}</span>
      <span className="text-sm font-medium text-slate-700">{label}</span>
    </Link>
  );
}
