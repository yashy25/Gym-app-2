import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarPlus, Share2, Sparkles, Trash2, Users } from "lucide-react";
import toast from "react-hot-toast";
import { deletePlan, fetchPlan, sharePlan } from "../api/plans";
import { addWorkoutLog } from "../api/logs";
import { apiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function PlanDetail() {
  const { planId } = useParams<{ planId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [shareEmail, setShareEmail] = useState("");
  const [logging, setLogging] = useState<string | null>(null);

  const { data: plan, isLoading } = useQuery({
    queryKey: ["plan", planId],
    queryFn: () => fetchPlan(planId!),
    enabled: Boolean(planId),
  });

  const shareMutation = useMutation({
    mutationFn: () => sharePlan(planId!, shareEmail),
    onSuccess: () => {
      toast.success(`Shared with ${shareEmail}`);
      setShareEmail("");
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Unable to share plan")),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deletePlan(planId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["plans"] });
      toast.success("Plan deleted");
      navigate("/plans");
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Unable to delete plan")),
  });

  async function logDay(dayName: string, exercises: { name: string; sets: number; reps: string }[]) {
    setLogging(dayName);
    try {
      await addWorkoutLog({
        date: new Date().toISOString(),
        planId,
        exercises: exercises.map((e) => ({ name: e.name, sets: e.sets, reps: e.reps })),
        notes: `Logged from plan: ${dayName}`,
      });
      queryClient.invalidateQueries({ queryKey: ["checkins"] });
      queryClient.invalidateQueries({ queryKey: ["workoutLogs"] });
      toast.success("Workout logged for today");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Unable to log workout"));
    } finally {
      setLogging(null);
    }
  }

  if (isLoading) return <p className="text-sm text-ink-500">Loading plan...</p>;
  if (!plan) return <p className="text-sm text-ink-500">Plan not found.</p>;

  const isOwner = plan.createdById === user?.id;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="page-title">{plan.name}</h1>
            {plan.isAiGenerated && (
              <span className="flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
                <Sparkles size={12} /> AI generated
              </span>
            )}
          </div>
          {plan.description && <p className="mt-1 max-w-2xl text-sm text-ink-500">{plan.description}</p>}
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-ink-400">
            <span>By {plan.createdBy?.name}</span>
            {plan.group && (
              <span className="flex items-center gap-1">
                <Users size={12} /> {plan.group.name}
              </span>
            )}
            {plan.goal && <span>Goal: {plan.goal.replace(/_/g, " ")}</span>}
            {plan.difficulty && <span>Level: {plan.difficulty}</span>}
          </div>
        </div>

        {isOwner && (
          <button
            onClick={() => confirm("Delete this plan?") && deleteMutation.mutate()}
            className="btn-danger"
          >
            <Trash2 size={16} />
            Delete
          </button>
        )}
      </div>

      {isOwner && (
        <div className="card">
          <h2 className="section-title mb-3 flex items-center gap-2">
            <Share2 size={16} /> Share with a gym buddy
          </h2>
          <div className="flex gap-2">
            <input
              className="input"
              type="email"
              placeholder="buddy@example.com"
              value={shareEmail}
              onChange={(e) => setShareEmail(e.target.value)}
            />
            <button
              onClick={() => shareEmail && shareMutation.mutate()}
              disabled={shareMutation.isPending}
              className="btn-primary shrink-0"
            >
              Share
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {plan.days.map((day) => (
          <div key={day.id} className="card">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="section-title">{day.name}</h3>
              <button
                onClick={() => logDay(day.name, day.exercises)}
                disabled={logging === day.name}
                className="btn-secondary text-xs"
              >
                <CalendarPlus size={14} />
                {logging === day.name ? "Logging..." : "Log today"}
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-ink-100 text-xs uppercase text-ink-400">
                    <th className="pb-2 pr-4">Exercise</th>
                    <th className="pb-2 pr-4">Muscle group</th>
                    <th className="pb-2 pr-4">Sets</th>
                    <th className="pb-2 pr-4">Reps</th>
                    <th className="pb-2">Rest</th>
                  </tr>
                </thead>
                <tbody>
                  {day.exercises.map((ex) => (
                    <tr key={ex.id} className="border-b border-ink-50">
                      <td className="py-2 pr-4 font-medium text-ink-900">{ex.name}</td>
                      <td className="py-2 pr-4 text-ink-500">{ex.muscleGroup || "—"}</td>
                      <td className="py-2 pr-4 text-ink-500">{ex.sets}</td>
                      <td className="py-2 pr-4 text-ink-500">{ex.reps}</td>
                      <td className="py-2 text-ink-500">{ex.restSeconds ? `${ex.restSeconds}s` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
