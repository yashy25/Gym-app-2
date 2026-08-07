import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as workoutsApi from "../api/workouts";
import { WorkoutPlan, Goal } from "../types";

const goalOptions: { value: Goal; label: string }[] = [
  { value: "LOSE_FAT", label: "Lose fat" },
  { value: "BUILD_MUSCLE", label: "Build muscle" },
  { value: "GAIN_STRENGTH", label: "Gain strength" },
  { value: "IMPROVE_ENDURANCE", label: "Improve endurance" },
  { value: "GENERAL_FITNESS", label: "General fitness" },
  { value: "MAINTAIN", label: "Maintain" },
];

export function WorkoutPlans() {
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [goal, setGoal] = useState<Goal | "">("");
  const [creating, setCreating] = useState(false);

  const load = () => workoutsApi.listPlans().then(setPlans).finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    if (!name.trim()) return;
    setCreating(true);
    try {
      await workoutsApi.createPlan({ name, goal: goal || undefined });
      setName("");
      setGoal("");
      setShowCreate(false);
      await load();
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Workout Plans</h1>
          <p className="text-slate-500">Build plans solo or with your gym crew.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>
          + New plan
        </button>
      </div>

      {showCreate && (
        <div className="card space-y-4 p-6">
          <h2 className="text-lg font-semibold">Create a workout plan</h2>
          <div>
            <label className="label">Name</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Summer Push/Pull/Legs" />
          </div>
          <div>
            <label className="label">Goal (optional)</label>
            <select className="input" value={goal} onChange={(e) => setGoal(e.target.value as Goal)}>
              <option value="">Select a goal</option>
              {goalOptions.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-3">
            <button className="btn-primary" onClick={handleCreate} disabled={creating}>
              {creating ? "Creating…" : "Create plan"}
            </button>
            <button className="btn-secondary" onClick={() => setShowCreate(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : plans.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="mb-4 text-slate-500">You don't have any workout plans yet.</p>
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            Create your first plan
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <Link key={plan.id} to={`/app/plans/${plan.id}`} className="card block p-5 hover:border-brand-300">
              <div className="mb-2 flex items-start justify-between">
                <h3 className="font-semibold text-slate-900">{plan.name}</h3>
                {plan.isAiGenerated && <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">✨ AI</span>}
              </div>
              {plan.description && <p className="mb-3 line-clamp-2 text-sm text-slate-500">{plan.description}</p>}
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  {plan.days.length} day{plan.days.length === 1 ? "" : "s"}
                </span>
                {plan.group && <span>👥 {plan.group.name}</span>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
