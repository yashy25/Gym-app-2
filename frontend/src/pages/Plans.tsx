import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Plus, Sparkles, Users } from "lucide-react";
import { fetchPlans } from "../api/plans";
import { EmptyState } from "./Dashboard";

export default function Plans() {
  const { data: plans, isLoading } = useQuery({ queryKey: ["plans"], queryFn: fetchPlans });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Workout Plans</h1>
          <p className="mt-1 text-sm text-ink-500">Plans you've created, that were shared with you, or made with AI.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/ai-coach" className="btn-secondary">
            <Sparkles size={16} />
            AI Coach
          </Link>
          <Link to="/plans/new" className="btn-primary">
            <Plus size={16} />
            New Plan
          </Link>
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-ink-500">Loading plans...</p>
      ) : plans && plans.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <Link key={plan.id} to={`/plans/${plan.id}`} className="card flex flex-col hover:shadow-md">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-ink-900">{plan.name}</h3>
                {plan.isAiGenerated && (
                  <span className="flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
                    <Sparkles size={12} /> AI
                  </span>
                )}
              </div>
              <p className="mt-1.5 line-clamp-2 text-sm text-ink-500">
                {plan.description || "No description provided."}
              </p>
              <div className="mt-4 flex items-center justify-between text-xs text-ink-400">
                <span>
                  {plan.days.length} day{plan.days.length === 1 ? "" : "s"}
                </span>
                {plan.group && (
                  <span className="flex items-center gap-1">
                    <Users size={12} /> {plan.group.name}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No workout plans yet"
          description="Build one manually, or let AI create one from your goals."
          actionLabel="Create a plan"
          actionTo="/plans/new"
        />
      )}
    </div>
  );
}
