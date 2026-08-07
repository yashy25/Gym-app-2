import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, apiErrorMessage } from "../api/client";
import { WorkoutPlan } from "../types";

export default function WorkoutPlanDetailPage() {
  const { planId } = useParams();
  const navigate = useNavigate();
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [logging, setLogging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get(`/workout-plans/${planId}`)
      .then((res) => setPlan(res.data.plan))
      .finally(() => setLoading(false));
  }, [planId]);

  async function handleLogSession() {
    setLogging(true);
    setError(null);
    try {
      await api.post("/workout-logs", { planId, date: new Date().toISOString() });
      navigate("/log");
    } catch (err) {
      setError(apiErrorMessage(err, "Could not log session"));
    } finally {
      setLogging(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this workout plan? This cannot be undone.")) return;
    await api.delete(`/workout-plans/${planId}`);
    navigate("/plans");
  }

  if (loading) return <p className="text-neutral-500">Loading plan…</p>;
  if (!plan) return <p className="text-neutral-500">Plan not found.</p>;

  return (
    <div className="space-y-6">
      <Link to="/plans" className="text-sm font-medium text-brand-700 hover:text-brand-800">
        ← Back to plans
      </Link>

      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-neutral-900">{plan.name}</h1>
              {plan.source === "AI_GENERATED" && (
                <span className="rounded-full bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-700">
                  AI generated
                </span>
              )}
            </div>
            {plan.description && <p className="mt-1 max-w-2xl text-neutral-600">{plan.description}</p>}
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-neutral-500">
              {plan.goal && <Tag>{plan.goal}</Tag>}
              {plan.difficulty && <Tag>{plan.difficulty}</Tag>}
              <Tag>{plan.days.length} days/week</Tag>
              {plan.group && <Tag>Shared with {plan.group.name}</Tag>}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleLogSession} disabled={logging} className="btn-primary">
              {logging ? "Logging…" : "Log this session"}
            </button>
            <button onClick={handleDelete} className="btn-danger">
              Delete
            </button>
          </div>
        </div>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {plan.days.map((day, idx) => (
          <div key={day.id ?? idx} className="card p-5">
            <h3 className="mb-3 font-semibold text-neutral-900">{day.name}</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-neutral-400">
                  <th className="pb-2 font-medium">Exercise</th>
                  <th className="pb-2 font-medium">Sets</th>
                  <th className="pb-2 font-medium">Reps</th>
                  <th className="pb-2 font-medium">Rest</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {day.exercises.map((ex, exIdx) => (
                  <tr key={ex.id ?? exIdx}>
                    <td className="py-2 pr-2 font-medium text-neutral-800">
                      {ex.name}
                      {ex.notes && <p className="text-xs font-normal text-neutral-500">{ex.notes}</p>}
                    </td>
                    <td className="py-2 text-neutral-600">{ex.sets}</td>
                    <td className="py-2 text-neutral-600">{ex.reps}</td>
                    <td className="py-2 text-neutral-600">
                      {ex.restSeconds ? `${ex.restSeconds}s` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-neutral-100 px-2.5 py-1 font-medium text-neutral-600">{children}</span>;
}
