import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PlanApi } from "../api/endpoints";
import type { WorkoutPlan } from "../types";
import { Spinner } from "../components/LoadingScreen";

export default function WorkoutPlans() {
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    PlanApi.list().then(({ plans }) => {
      setPlans(plans);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Workout Plans</h1>
          <p className="mt-1 text-slate-500">Plans you've created or that have been shared with your groups.</p>
        </div>
        <Link to="/app/ai-generator" className="btn-primary">
          + Generate with AI
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-12 text-slate-400">
          <Spinner />
        </div>
      ) : plans.length === 0 ? (
        <div className="card py-12 text-center">
          <p className="text-slate-500">No workout plans yet.</p>
          <Link to="/app/ai-generator" className="btn-primary mt-4 inline-flex">
            Create your first plan
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <Link key={plan.id} to={`/app/plans/${plan.id}`} className="card transition-shadow hover:shadow-lg">
              <div className="flex items-start justify-between">
                <h3 className="font-semibold text-ink-900">{plan.name}</h3>
                {plan.isAiGenerated && (
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
                    AI
                  </span>
                )}
              </div>
              {plan.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{plan.description}</p>}
              <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                <span>
                  {plan.days.length} day{plan.days.length === 1 ? "" : "s"}
                </span>
                {plan.group && <span>Shared with {plan.group.name}</span>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
