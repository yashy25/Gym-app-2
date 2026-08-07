import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { checkInToday, listCheckIns } from "../api/checkins";
import { getNutritionSummary } from "../api/nutrition";
import { listPlans } from "../api/plans";
import { listLogs } from "../api/logs";
import { CheckInsResponse } from "../api/checkins";
import { NutritionSummary, WorkoutPlan, WorkoutLog } from "../api/types";
import { Badge, Button, Card, PageHeader, Spinner } from "../components/ui";
import { apiErrorMessage } from "../api/client";

export default function Dashboard() {
  const { user } = useAuth();
  const [checkins, setCheckins] = useState<CheckInsResponse | null>(null);
  const [nutrition, setNutrition] = useState<NutritionSummary | null>(null);
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [c, n, p, l] = await Promise.all([listCheckIns(), getNutritionSummary(), listPlans(), listLogs(5)]);
      setCheckins(c);
      setNutrition(n);
      setPlans(p);
      setLogs(l);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const todayKey = new Date().toISOString().slice(0, 10);
  const checkedInToday = checkins?.checkIns.some((c) => c.date.slice(0, 10) === todayKey);

  const handleCheckIn = async () => {
    setCheckingIn(true);
    setError(null);
    try {
      await checkInToday();
      await load();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not check in"));
    } finally {
      setCheckingIn(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="h-8 w-8 text-brand-600" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title={`Welcome back, ${user?.name?.split(" ")[0] ?? "there"}`} description="Here's where things stand today." />

      {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-4">{error}</p>}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Current streak" value={`${checkins?.streak.current ?? 0} days`} accent="brand" />
        <StatCard label="Longest streak" value={`${checkins?.streak.longest ?? 0} days`} accent="ink" />
        <StatCard label="Total check-ins" value={String(checkins?.totalCheckIns ?? 0)} accent="ink" />
        <StatCard
          label="Calories today"
          value={nutrition ? `${nutrition.consumed.calories} kcal` : "—"}
          accent="amber"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="p-6 lg:col-span-1 flex flex-col items-center text-center justify-center">
          <p className="text-sm font-medium text-ink-500">Did you train today?</p>
          <Button className="mt-4" size="lg" disabled={checkedInToday || checkingIn} onClick={handleCheckIn}>
            {checkedInToday ? "Checked in ✓" : checkingIn ? "Checking in…" : "Check in to the gym"}
          </Button>
          <Link to="/app/gym-log" className="text-xs text-brand-600 font-medium mt-3 hover:underline">
            View full history
          </Link>
        </Card>

        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-ink-900">Your workout plans</h2>
            <Link to="/app/plans" className="text-sm font-medium text-brand-600 hover:underline">
              View all
            </Link>
          </div>
          {plans.length === 0 ? (
            <p className="text-sm text-ink-500">
              You don't have a plan yet. <Link to="/app/ai-coach" className="text-brand-600 font-medium">Ask the AI coach</Link> to build one.
            </p>
          ) : (
            <div className="space-y-3">
              {plans.slice(0, 4).map((plan) => (
                <Link
                  key={plan.id}
                  to={`/app/plans/${plan.id}`}
                  className="flex items-center justify-between rounded-xl border border-ink-100 px-4 py-3 hover:border-brand-300 hover:bg-brand-50/40 transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink-900">{plan.title}</p>
                    <p className="text-xs text-ink-500">{plan.days.length} training days · {plan.members.length} collaborator(s)</p>
                  </div>
                  {plan.isAiGenerated && <Badge>AI generated</Badge>}
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card className="p-6 mt-6">
        <h2 className="font-semibold text-ink-900 mb-4">Recent activity</h2>
        {logs.length === 0 ? (
          <p className="text-sm text-ink-500">No logged workouts yet — log one from a plan or the Gym Log page.</p>
        ) : (
          <ul className="divide-y divide-ink-100">
            {logs.map((log) => (
              <li key={log.id} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-ink-900">{log.plan?.title ?? "Freeform workout"}</p>
                  <p className="text-ink-400 text-xs">{new Date(log.date).toLocaleDateString()}</p>
                </div>
                <div className="text-ink-500 text-xs flex gap-3">
                  {log.durationMinutes && <span>{log.durationMinutes} min</span>}
                  {log.caloriesBurned && <span>{log.caloriesBurned} kcal</span>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string; accent: "brand" | "ink" | "amber" }) {
  const accents = {
    brand: "text-brand-600",
    ink: "text-ink-800",
    amber: "text-amber-600",
  };
  return (
    <Card className="p-5">
      <p className="text-xs font-medium text-ink-400 uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-bold mt-1.5 ${accents[accent]}`}>{value}</p>
    </Card>
  );
}
