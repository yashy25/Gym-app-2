import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { GymLogApi, FoodApi, PlanApi, UserApi } from "../api/endpoints";
import { StatCard } from "../components/StatCard";
import type { WorkoutPlan } from "../types";

export default function Dashboard() {
  const { user } = useAuth();
  const [streak, setStreak] = useState<number | null>(null);
  const [caloriesToday, setCaloriesToday] = useState<number | null>(null);
  const [calorieGoal, setCalorieGoal] = useState<number | null>(null);
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [streakRes, foodRes, plansRes, calorieSummary] = await Promise.all([
        GymLogApi.streak(),
        FoodApi.list(new Date().toISOString()),
        PlanApi.list(),
        UserApi.calorieSummary(),
      ]);
      setStreak(streakRes.streak);
      setCaloriesToday(foodRes.totals.calories);
      setCalorieGoal(calorieSummary.goal ?? null);
      setPlans(plansRes.plans.slice(0, 3));
      setLoading(false);
    })();
  }, []);

  const firstName = user?.name.split(" ")[0];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Welcome back, {firstName} 👋</h1>
        <p className="mt-1 text-slate-500">Here's how your training is going.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon="🔥"
          label="Current streak"
          value={loading ? "—" : `${streak} day${streak === 1 ? "" : "s"}`}
          hint="Consecutive days checked in"
        />
        <StatCard
          icon="🍎"
          label="Calories today"
          value={loading ? "—" : `${caloriesToday}`}
          hint={calorieGoal ? `Goal: ${calorieGoal} kcal` : "Set a goal in your profile"}
        />
        <StatCard icon="📋" label="Active plans" value={loading ? "—" : `${plans.length}`} hint="Shared or personal" />
      </div>

      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink-900">Recent workout plans</h2>
          <Link to="/app/plans" className="text-sm font-semibold text-brand-700 hover:text-brand-800">
            View all
          </Link>
        </div>
        {plans.length === 0 ? (
          <EmptyPlans />
        ) : (
          <ul className="divide-y divide-slate-100">
            {plans.map((plan) => (
              <li key={plan.id} className="py-3">
                <Link to={`/app/plans/${plan.id}`} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-ink-900">{plan.name}</p>
                    <p className="text-sm text-slate-500">
                      {plan.days.length} day{plan.days.length === 1 ? "" : "s"}
                      {plan.group ? ` · shared with ${plan.group.name}` : ""}
                      {plan.isAiGenerated ? " · AI generated" : ""}
                    </p>
                  </div>
                  <span className="text-slate-400">→</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <QuickAction to="/app/ai-generator" icon="✨" title="Generate an AI workout" body="Answer a few questions" />
        <QuickAction to="/app/log" icon="📅" title="Log today's gym visit" body="Keep your streak alive" />
        <QuickAction to="/app/groups" icon="🤝" title="Invite a gym buddy" body="Train together" />
      </div>
    </div>
  );
}

function EmptyPlans() {
  return (
    <div className="py-8 text-center">
      <p className="text-slate-500">No workout plans yet.</p>
      <Link to="/app/ai-generator" className="btn-primary mt-4 inline-flex">
        Generate your first plan
      </Link>
    </div>
  );
}

function QuickAction({ to, icon, title, body }: { to: string; icon: string; title: string; body: string }) {
  return (
    <Link to={to} className="card flex items-start gap-3 transition-shadow hover:shadow-lg">
      <span className="text-2xl">{icon}</span>
      <div>
        <p className="font-semibold text-ink-900">{title}</p>
        <p className="text-sm text-slate-500">{body}</p>
      </div>
    </Link>
  );
}
