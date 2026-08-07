import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import * as workoutsApi from "../api/workouts";
import * as exercisesApi from "../api/exercises";
import { useAuth } from "../context/AuthContext";
import { WorkoutPlan, Exercise } from "../types";

export function WorkoutPlanDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [newDayName, setNewDayName] = useState("");
  const [shareEmail, setShareEmail] = useState("");
  const [shareRole, setShareRole] = useState<"EDITOR" | "VIEWER">("VIEWER");
  const [shareError, setShareError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    const p = await workoutsApi.getPlan(id);
    setPlan(p);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const isOwner = plan?.createdById === user?.id;
  const canEdit = isOwner || plan?.collaborators?.some((c) => c.user.id === user?.id && c.role === "EDITOR");

  const handleAddDay = async () => {
    if (!id || !newDayName.trim()) return;
    await workoutsApi.addDay(id, { name: newDayName, order: plan?.days.length ?? 0 });
    setNewDayName("");
    await load();
  };

  const handleDeleteDay = async (dayId: string) => {
    await workoutsApi.deleteDay(dayId);
    await load();
  };

  const handleShare = async () => {
    if (!id || !shareEmail.trim()) return;
    setShareError(null);
    try {
      await workoutsApi.sharePlan(id, shareEmail, shareRole);
      setShareEmail("");
      await load();
    } catch (err: any) {
      setShareError(err.response?.data?.error ?? "Could not share plan");
    }
  };

  const handleDelete = async () => {
    if (!id || !confirm("Delete this workout plan? This cannot be undone.")) return;
    await workoutsApi.deletePlan(id);
    navigate("/app/plans");
  };

  const handleDuplicate = async () => {
    if (!id) return;
    const copy = await workoutsApi.duplicatePlan(id);
    navigate(`/app/plans/${copy.id}`);
  };

  if (loading) return <p className="text-slate-500">Loading…</p>;
  if (!plan) return <p className="text-slate-500">Plan not found.</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="page-title">{plan.name}</h1>
          {plan.description && <p className="mt-1 max-w-2xl text-slate-500">{plan.description}</p>}
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-400">
            {plan.isAiGenerated && <span className="rounded-full bg-brand-50 px-2 py-1 font-medium text-brand-700">✨ AI generated</span>}
            {plan.group && <span className="rounded-full bg-slate-100 px-2 py-1 font-medium text-slate-600">👥 {plan.group.name}</span>}
            <span>Created by {plan.createdBy?.name}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={handleDuplicate}>
            Duplicate
          </button>
          {isOwner && (
            <button className="btn-danger" onClick={handleDelete}>
              Delete
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {plan.days
          .slice()
          .sort((a, b) => a.order - b.order)
          .map((day) => (
            <DayCard key={day.id} planId={plan.id} day={day} canEdit={!!canEdit} onChange={load} onDelete={() => handleDeleteDay(day.id)} />
          ))}
      </div>

      {canEdit && (
        <div className="card flex flex-wrap items-center gap-3 p-4">
          <input className="input max-w-xs" placeholder="e.g. Push Day" value={newDayName} onChange={(e) => setNewDayName(e.target.value)} />
          <button className="btn-primary" onClick={handleAddDay}>
            + Add day
          </button>
        </div>
      )}

      {isOwner && (
        <div className="card space-y-4 p-6">
          <h2 className="text-lg font-semibold">Share this plan</h2>
          {shareError && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{shareError}</div>}
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[200px]">
              <label className="label">Gym buddy's email</label>
              <input className="input" value={shareEmail} onChange={(e) => setShareEmail(e.target.value)} placeholder="friend@example.com" />
            </div>
            <div>
              <label className="label">Access</label>
              <select className="input" value={shareRole} onChange={(e) => setShareRole(e.target.value as "EDITOR" | "VIEWER")}>
                <option value="VIEWER">Can view</option>
                <option value="EDITOR">Can edit</option>
              </select>
            </div>
            <button className="btn-primary" onClick={handleShare}>
              Share
            </button>
          </div>
          {plan.collaborators && plan.collaborators.length > 0 && (
            <ul className="divide-y divide-slate-100">
              {plan.collaborators.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-2 text-sm">
                  <span>
                    {c.user.name} <span className="text-slate-400">({c.user.email})</span>
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">{c.role}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function DayCard({
  planId,
  day,
  canEdit,
  onChange,
  onDelete,
}: {
  planId: string;
  day: WorkoutPlan["days"][number];
  canEdit: boolean;
  onChange: () => void;
  onDelete: () => void;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<Exercise[]>([]);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState("8-12");
  const [rest, setRest] = useState(60);

  useEffect(() => {
    const timeout = setTimeout(() => {
      exercisesApi.listExercises(search || undefined).then(setResults);
    }, 200);
    return () => clearTimeout(timeout);
  }, [search]);

  const handleAddExercise = async () => {
    if (!selectedExercise) return;
    await workoutsApi.addExercise(day.id, {
      exerciseId: selectedExercise.id,
      order: day.exercises.length,
      sets,
      reps,
      restSeconds: rest,
    });
    setShowAdd(false);
    setSelectedExercise(null);
    setSearch("");
    onChange();
  };

  const handleRemoveExercise = async (weId: string) => {
    await workoutsApi.deleteExercise(weId);
    onChange();
  };

  return (
    <div className="card p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold">{day.name}</h3>
        {canEdit && (
          <button className="text-sm text-red-600 hover:text-red-700" onClick={onDelete}>
            Remove day
          </button>
        )}
      </div>

      {day.exercises.length === 0 ? (
        <p className="text-sm text-slate-400">No exercises added yet.</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase text-slate-400">
              <th className="pb-2">Exercise</th>
              <th className="pb-2">Sets</th>
              <th className="pb-2">Reps</th>
              <th className="pb-2">Rest</th>
              {canEdit && <th className="pb-2"></th>}
            </tr>
          </thead>
          <tbody>
            {day.exercises
              .slice()
              .sort((a, b) => a.order - b.order)
              .map((we) => (
                <tr key={we.id} className="border-t border-slate-100">
                  <td className="py-2 font-medium text-slate-800">
                    {we.exercise.name}
                    <div className="text-xs font-normal text-slate-400">
                      {we.exercise.muscleGroup} · {we.exercise.equipment}
                    </div>
                  </td>
                  <td className="py-2">{we.sets}</td>
                  <td className="py-2">{we.reps}</td>
                  <td className="py-2">{we.restSeconds}s</td>
                  {canEdit && (
                    <td className="py-2 text-right">
                      <button className="text-slate-400 hover:text-red-600" onClick={() => handleRemoveExercise(we.id)}>
                        ✕
                      </button>
                    </td>
                  )}
                </tr>
              ))}
          </tbody>
        </table>
      )}

      {canEdit && (
        <div className="mt-4">
          {showAdd ? (
            <div className="space-y-3 rounded-lg border border-slate-200 p-4">
              <input className="input" placeholder="Search exercises…" value={search} onChange={(e) => setSearch(e.target.value)} />
              <div className="max-h-40 overflow-y-auto rounded-lg border border-slate-100">
                {results.map((ex) => (
                  <button
                    key={ex.id}
                    onClick={() => setSelectedExercise(ex)}
                    className={`block w-full px-3 py-2 text-left text-sm hover:bg-slate-50 ${selectedExercise?.id === ex.id ? "bg-brand-50 text-brand-700" : ""}`}
                  >
                    {ex.name} <span className="text-xs text-slate-400">({ex.muscleGroup})</span>
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-3">
                <div>
                  <label className="label">Sets</label>
                  <input type="number" min={1} className="input w-20" value={sets} onChange={(e) => setSets(Number(e.target.value))} />
                </div>
                <div>
                  <label className="label">Reps</label>
                  <input className="input w-24" value={reps} onChange={(e) => setReps(e.target.value)} />
                </div>
                <div>
                  <label className="label">Rest (s)</label>
                  <input type="number" min={0} className="input w-24" value={rest} onChange={(e) => setRest(Number(e.target.value))} />
                </div>
              </div>
              <div className="flex gap-2">
                <button className="btn-primary" disabled={!selectedExercise} onClick={handleAddExercise}>
                  Add exercise
                </button>
                <button className="btn-secondary" onClick={() => setShowAdd(false)}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button className="btn-secondary" onClick={() => setShowAdd(true)}>
              + Add exercise
            </button>
          )}
        </div>
      )}
    </div>
  );
}
