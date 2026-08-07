import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { format, isSameWeek, parseISO } from "date-fns";
import { CalendarCheck, Dumbbell, Flame, Sparkles, Users } from "lucide-react";
import { fetchCheckIns } from "../api/logs";
import { fetchPlans } from "../api/plans";
import { fetchCalorieSummary } from "../api/calories";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const today = format(new Date(), "yyyy-MM-dd");

  const { data: checkIns } = useQuery({ queryKey: ["checkins"], queryFn: fetchCheckIns });
  const { data: plans } = useQuery({ queryKey: ["plans"], queryFn: fetchPlans });
  const { data: calories } = useQuery({
    queryKey: ["calories", today],
    queryFn: () => fetchCalorieSummary(today),
  });

  const weeklyVisits =
    checkIns?.filter((c) => isSameWeek(parseISO(c.date), new Date(), { weekStartsOn: 1 })).length ?? 0;

  const firstName = user?.name?.split(" ")[0];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-title">Welcome back, {firstName}</h1>
        <p className="mt-1 text-sm text-ink-500">Here's where your training stands today.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard icon={<CalendarCheck size={18} />} label="Visits this week" value={weeklyVisits} />
        <StatCard icon={<Dumbbell size={18} />} label="Active plans" value={plans?.length ?? 0} />
        <StatCard
          icon={<Flame size={18} />}
          label="Calories today"
          value={calories ? `${calories.consumed.calories}` : "—"}
          suffix={calories ? ` / ${calories.goals.calories}` : ""}
        />
        <StatCard
          icon={<Users size={18} />}
          label="Net calories"
          value={calories ? calories.net : "—"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="section-title">Your workout plans</h2>
            <Link to="/plans" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
              View all
            </Link>
          </div>
          {plans && plans.length > 0 ? (
            <ul className="divide-y divide-ink-100">
              {plans.slice(0, 5).map((plan) => (
                <li key={plan.id} className="py-3">
                  <Link to={`/plans/${plan.id}`} className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-ink-900">{plan.name}</p>
                      <p className="text-xs text-ink-500">
                        {plan.days.length} day{plan.days.length === 1 ? "" : "s"}
                        {plan.group ? ` · shared with ${plan.group.name}` : ""}
                        {plan.isAiGenerated ? " · AI generated" : ""}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-ink-400">
                      {plan.createdBy?.name ?? ""}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="No workout plans yet"
              description="Create your first plan or generate one with AI."
              actionLabel="Create a plan"
              actionTo="/plans/new"
            />
          )}
        </div>

        <div className="card flex flex-col justify-between bg-gradient-to-br from-brand-600 to-brand-800 text-white">
          <div>
            <Sparkles size={22} />
            <h2 className="mt-3 text-lg font-semibold">Let AI build your next plan</h2>
            <p className="mt-1.5 text-sm text-brand-100">
              Answer a few quick questions about your goals, experience, and equipment.
            </p>
          </div>
          <Link
            to="/ai-coach"
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
          >
            Generate a workout
          </Link>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  suffix,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  suffix?: string;
}) {
  return (
    <div className="card">
      <div className="flex items-center gap-2 text-ink-500">
        {icon}
        <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
      </div>
      <p className="mt-2 text-2xl font-bold text-ink-900">
        {value}
        {suffix ? <span className="text-base font-medium text-ink-400">{suffix}</span> : null}
      </p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionTo,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-ink-200 py-10 text-center">
      <p className="font-medium text-ink-900">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-ink-500">{description}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-primary mt-4">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
