import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { WorkoutPlan } from "../types";

export default function WorkoutPlansPage() {
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/workout-plans")
      .then((res) => setPlans(res.data.plans))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Workout Plans</h1>
          <p className="text-neutral-500">Plans you've built, joined, or generated with AI.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/ai-generator" className="btn-secondary">
            AI Generate
          </Link>
          <Link to="/plans/new" className="btn-primary">
            New Plan
          </Link>
        </div>
      </div>

      {loading ? (
        <p className="text-neutral-500">Loading plans…</p>
      ) : plans.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <p className="text-neutral-600">You don't have any workout plans yet.</p>
          <div className="flex gap-2">
            <Link to="/plans/new" className="btn-primary">
              Create manually
            </Link>
            <Link to="/ai-generator" className="btn-secondary">
              Generate with AI
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <Link
              key={plan.id}
              to={`/plans/${plan.id}`}
              className="card flex flex-col p-5 transition-shadow hover:shadow-md"
            >
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-semibold text-neutral-900">{plan.name}</h3>
                {plan.source === "AI_GENERATED" && (
                  <span className="rounded-full bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-700">
                    AI
                  </span>
                )}
              </div>
              {plan.description && (
                <p className="mb-3 line-clamp-2 text-sm text-neutral-500">{plan.description}</p>
              )}
              <div className="mt-auto flex items-center gap-2 text-xs text-neutral-500">
                <span>{plan.days.length} day{plan.days.length === 1 ? "" : "s"}/week</span>
                {plan.group && (
                  <>
                    <span>·</span>
                    <span className="font-medium text-brand-700">{plan.group.name}</span>
                  </>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
