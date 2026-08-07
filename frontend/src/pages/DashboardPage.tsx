import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { WorkoutLog, CalorieEntry, WorkoutPlan } from "../types";

interface Stats {
  currentStreak: number;
  totalWorkouts: number;
  recentLogs: WorkoutLog[];
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [todayCalories, setTodayCalories] = useState<{
    totals: { consumed: number; burnedFromHealth: number; target: number | null; remaining: number | null };
    entries: CalorieEntry[];
  } | null>(null);
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/users/me/stats"),
      api.get("/calories"),
      api.get("/workout-plans"),
    ])
      .then(([statsRes, caloriesRes, plansRes]) => {
        setStats(statsRes.data);
        setTodayCalories(caloriesRes.data);
        setPlans(plansRes.data.plans.slice(0, 3));
      })
      .finally(() => setLoading(false));
  }, []);

  const firstName = user?.name?.split(" ")[0] ?? "there";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Welcome back, {firstName} 👋</h1>
        <p className="text-neutral-500">Here's where things stand today.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Current streak"
          value={loading ? "…" : `${stats?.currentStreak ?? 0} day${stats?.currentStreak === 1 ? "" : "s"}`}
          accent="bg-brand-600"
        />
        <StatCard
          label="Total workouts logged"
          value={loading ? "…" : String(stats?.totalWorkouts ?? 0)}
          accent="bg-sky-600"
        />
        <StatCard
          label="Calories today"
          value={loading ? "…" : String(todayCalories?.totals.consumed ?? 0)}
          accent="bg-amber-500"
        />
        <StatCard
          label="Calorie target"
          value={loading ? "…" : todayCalories?.totals.target != null ? String(todayCalories.totals.target) : "Set in profile"}
          accent="bg-violet-600"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-neutral-900">Recent workouts</h2>
            <Link to="/log" className="text-sm font-medium text-brand-700 hover:text-brand-800">
              Log a workout →
            </Link>
          </div>
          {stats?.recentLogs.length ? (
            <ul className="divide-y divide-neutral-100">
              {stats.recentLogs.map((log) => (
                <li key={log.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium text-neutral-900">
                      {log.plan?.name ?? "Freestyle session"}
                    </p>
                    <p className="text-sm text-neutral-500">
                      {new Date(log.date).toLocaleDateString(undefined, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                      {log.durationMinutes ? ` · ${log.durationMinutes} min` : ""}
                    </p>
                  </div>
                  {log.caloriesBurned ? (
                    <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700">
                      {log.caloriesBurned} kcal
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState text="No workouts logged yet. Hit the gym and log your first session!" />
          )}
        </div>

        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-neutral-900">Your plans</h2>
            <Link to="/plans" className="text-sm font-medium text-brand-700 hover:text-brand-800">
              View all →
            </Link>
          </div>
          {plans.length ? (
            <ul className="space-y-3">
              {plans.map((plan) => (
                <li key={plan.id}>
                  <Link
                    to={`/plans/${plan.id}`}
                    className="block rounded-lg border border-neutral-100 p-3 hover:border-brand-200 hover:bg-brand-50/40"
                  >
                    <p className="font-medium text-neutral-900">{plan.name}</p>
                    <p className="text-xs text-neutral-500">
                      {plan.days.length} day{plan.days.length === 1 ? "" : "s"}/week
                      {plan.source === "AI_GENERATED" ? " · AI generated" : ""}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState text="No plans yet." />
          )}
          <Link to="/ai-generator" className="btn-primary mt-4 w-full">
            Generate an AI workout
          </Link>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="card p-5">
      <div className={`mb-3 h-1.5 w-10 rounded-full ${accent}`} />
      <p className="text-2xl font-bold text-neutral-900">{value}</p>
      <p className="text-sm text-neutral-500">{label}</p>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <p className="py-6 text-center text-sm text-neutral-500">{text}</p>;
}
