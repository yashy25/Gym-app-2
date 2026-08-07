import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { PlanApi, GroupApi, GymLogApi } from "../api/endpoints";
import type { WorkoutPlan, WorkoutDay, WorkoutGroup } from "../types";
import { Spinner } from "../components/LoadingScreen";
import { useAuth } from "../context/AuthContext";

export default function WorkoutPlanDetail() {
  const { planId } = useParams<{ planId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [groups, setGroups] = useState<WorkoutGroup[]>([]);
  const [editing, setEditing] = useState(false);
  const [draftDays, setDraftDays] = useState<WorkoutDay[]>([]);
  const [saving, setSaving] = useState(false);
  const [loggedMsg, setLoggedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!planId) return;
    PlanApi.get(planId).then(({ plan }) => setPlan(plan));
    GroupApi.list().then(({ groups }) => setGroups(groups));
  }, [planId]);

  if (!plan) {
    return (
      <div className="flex justify-center py-12 text-slate-400">
        <Spinner />
      </div>
    );
  }

  const isOwner = plan.createdById === user?.id;

  function startEditing() {
    setDraftDays(JSON.parse(JSON.stringify(plan!.days)));
    setEditing(true);
  }

  async function saveEdits() {
    setSaving(true);
    try {
      const { plan: updated } = await PlanApi.update(plan!.id, { days: draftDays });
      setPlan(updated);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  async function shareToGroup(groupId: string) {
    if (!groupId) return;
    const { plan: updated } = await PlanApi.share(plan!.id, groupId);
    setPlan(updated);
  }

  async function deletePlan() {
    if (!confirm("Delete this workout plan? This cannot be undone.")) return;
    await PlanApi.remove(plan!.id);
    navigate("/app/plans");
  }

  async function logCheckIn() {
    await GymLogApi.create({ date: new Date().toISOString(), planId: plan!.id });
    setLoggedMsg("Logged today's session for this plan!");
    setTimeout(() => setLoggedMsg(null), 3000);
  }

  function updateDraftExercise(dayIdx: number, exIdx: number, field: string, value: string | number) {
    setDraftDays((prev) => {
      const next = [...prev];
      next[dayIdx] = { ...next[dayIdx], exercises: [...next[dayIdx].exercises] };
      next[dayIdx].exercises[exIdx] = { ...next[dayIdx].exercises[exIdx], [field]: value };
      return next;
    });
  }

  function addExercise(dayIdx: number) {
    setDraftDays((prev) => {
      const next = [...prev];
      next[dayIdx] = {
        ...next[dayIdx],
        exercises: [...next[dayIdx].exercises, { name: "New exercise", sets: 3, reps: "10" }],
      };
      return next;
    });
  }

  function removeExercise(dayIdx: number, exIdx: number) {
    setDraftDays((prev) => {
      const next = [...prev];
      next[dayIdx] = { ...next[dayIdx], exercises: next[dayIdx].exercises.filter((_, i) => i !== exIdx) };
      return next;
    });
  }

  function addDay() {
    setDraftDays((prev) => [...prev, { name: `Day ${prev.length + 1}`, exercises: [] }]);
  }

  function removeDay(dayIdx: number) {
    setDraftDays((prev) => prev.filter((_, i) => i !== dayIdx));
  }

  const daysToRender = editing ? draftDays : plan.days;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/app/plans" className="text-sm text-slate-500 hover:text-slate-700">
          ← All plans
        </Link>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ink-900">{plan.name}</h1>
            {plan.description && <p className="mt-1 max-w-2xl text-slate-500">{plan.description}</p>}
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              {plan.isAiGenerated && (
                <span className="rounded-full bg-brand-50 px-2 py-0.5 font-medium text-brand-700">✨ AI generated</span>
              )}
              {plan.group && (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                  Shared with {plan.group.name}
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={logCheckIn} className="btn-secondary">
              ✅ Log today's session
            </button>
            {isOwner && !editing && (
              <button onClick={startEditing} className="btn-secondary">
                Edit plan
              </button>
            )}
            {isOwner && !plan.group && groups.length > 0 && (
              <select
                className="input w-auto"
                defaultValue=""
                onChange={(e) => shareToGroup(e.target.value)}
              >
                <option value="" disabled>
                  Share with group…
                </option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            )}
            {isOwner && (
              <button onClick={deletePlan} className="btn-ghost text-red-600 hover:bg-red-50">
                Delete
              </button>
            )}
          </div>
        </div>
        {loggedMsg && <p className="mt-2 text-sm text-brand-700">{loggedMsg}</p>}
      </div>

      {editing && (
        <div className="flex justify-end gap-2">
          <button onClick={addDay} className="btn-secondary text-sm">
            + Add day
          </button>
          <button onClick={() => setEditing(false)} className="btn-ghost text-sm">
            Cancel
          </button>
          <button onClick={saveEdits} disabled={saving} className="btn-primary text-sm">
            {saving && <Spinner />} Save changes
          </button>
        </div>
      )}

      <div className="space-y-6">
        {daysToRender.map((day, dayIdx) => (
          <div key={day.id ?? dayIdx} className="card">
            <div className="mb-4 flex items-center justify-between">
              {editing ? (
                <input
                  className="input w-64 font-semibold"
                  value={day.name}
                  onChange={(e) =>
                    setDraftDays((prev) => {
                      const next = [...prev];
                      next[dayIdx] = { ...next[dayIdx], name: e.target.value };
                      return next;
                    })
                  }
                />
              ) : (
                <h2 className="text-lg font-semibold text-ink-900">{day.name}</h2>
              )}
              {editing && (
                <button onClick={() => removeDay(dayIdx)} className="text-xs text-slate-400 hover:text-red-600">
                  Remove day
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
                    <th className="pb-2 pr-4">Exercise</th>
                    <th className="pb-2 pr-4">Muscle</th>
                    <th className="pb-2 pr-4">Sets</th>
                    <th className="pb-2 pr-4">Reps</th>
                    <th className="pb-2 pr-4">Rest</th>
                    {editing && <th className="pb-2" />}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {day.exercises.map((ex, exIdx) =>
                    editing ? (
                      <tr key={exIdx}>
                        <td className="py-2 pr-4">
                          <input
                            className="input"
                            value={ex.name}
                            onChange={(e) => updateDraftExercise(dayIdx, exIdx, "name", e.target.value)}
                          />
                        </td>
                        <td className="py-2 pr-4">
                          <input
                            className="input"
                            value={ex.muscleGroup ?? ""}
                            onChange={(e) => updateDraftExercise(dayIdx, exIdx, "muscleGroup", e.target.value)}
                          />
                        </td>
                        <td className="py-2 pr-4 w-20">
                          <input
                            type="number"
                            className="input"
                            value={ex.sets}
                            onChange={(e) => updateDraftExercise(dayIdx, exIdx, "sets", Number(e.target.value))}
                          />
                        </td>
                        <td className="py-2 pr-4 w-24">
                          <input
                            className="input"
                            value={ex.reps}
                            onChange={(e) => updateDraftExercise(dayIdx, exIdx, "reps", e.target.value)}
                          />
                        </td>
                        <td className="py-2 pr-4 w-24">
                          <input
                            type="number"
                            className="input"
                            value={ex.restSeconds ?? 0}
                            onChange={(e) => updateDraftExercise(dayIdx, exIdx, "restSeconds", Number(e.target.value))}
                          />
                        </td>
                        <td className="py-2">
                          <button
                            onClick={() => removeExercise(dayIdx, exIdx)}
                            className="text-xs text-slate-400 hover:text-red-600"
                          >
                            ✕
                          </button>
                        </td>
                      </tr>
                    ) : (
                      <tr key={exIdx}>
                        <td className="py-2 pr-4 font-medium text-ink-900">{ex.name}</td>
                        <td className="py-2 pr-4 text-slate-500">{ex.muscleGroup || "—"}</td>
                        <td className="py-2 pr-4 text-slate-500">{ex.sets}</td>
                        <td className="py-2 pr-4 text-slate-500">{ex.reps}</td>
                        <td className="py-2 pr-4 text-slate-500">{ex.restSeconds ? `${ex.restSeconds}s` : "—"}</td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
              {editing && (
                <button onClick={() => addExercise(dayIdx)} className="mt-3 text-sm font-semibold text-brand-700">
                  + Add exercise
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
