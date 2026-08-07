import { FormEvent, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { deletePlan, getPlan, replacePlanDays, sharePlan, unsharePlan } from "../api/plans";
import { createLog } from "../api/logs";
import { WorkoutDay, WorkoutPlan } from "../api/types";
import { Badge, Button, Card, Input, Label, PageHeader, Select, Spinner } from "../components/ui";
import { apiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function PlanDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [days, setDays] = useState<WorkoutDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showShare, setShowShare] = useState(false);

  const load = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const p = await getPlan(id);
      setPlan(p);
      setDays(p.days);
      setDirty(false);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not load plan"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="h-8 w-8 text-brand-600" />
      </div>
    );
  }

  if (!plan) {
    return <p className="text-ink-500">{error ?? "Plan not found."}</p>;
  }

  const isOwner = plan.ownerId === user?.id;
  const myRole = plan.members.find((m) => m.userId === user?.id)?.role;
  const canEdit = isOwner || myRole === "collaborator";

  const updateDay = (dayIdx: number, update: Partial<WorkoutDay>) => {
    setDays((prev) => prev.map((d, i) => (i === dayIdx ? { ...d, ...update } : d)));
    setDirty(true);
  };

  const addDay = () => {
    setDays((prev) => [...prev, { dayOfWeek: prev.length % 7, label: `Day ${prev.length + 1}`, order: prev.length, exercises: [] }]);
    setDirty(true);
  };

  const removeDay = (dayIdx: number) => {
    setDays((prev) => prev.filter((_, i) => i !== dayIdx));
    setDirty(true);
  };

  const addExercise = (dayIdx: number) => {
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIdx
          ? { ...d, exercises: [...d.exercises, { name: "New Exercise", sets: 3, reps: "8-12", restSeconds: 60, order: d.exercises.length }] }
          : d
      )
    );
    setDirty(true);
  };

  const updateExercise = (dayIdx: number, exIdx: number, update: Partial<WorkoutDay["exercises"][number]>) => {
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIdx ? { ...d, exercises: d.exercises.map((ex, j) => (j === exIdx ? { ...ex, ...update } : ex)) } : d
      )
    );
    setDirty(true);
  };

  const removeExercise = (dayIdx: number, exIdx: number) => {
    setDays((prev) => prev.map((d, i) => (i === dayIdx ? { ...d, exercises: d.exercises.filter((_, j) => j !== exIdx) } : d)));
    setDirty(true);
  };

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await replacePlanDays(id, days);
      setPlan(updated);
      setDays(updated.days);
      setDirty(false);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not save changes"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !confirm("Delete this plan? This can't be undone.")) return;
    await deletePlan(id);
    navigate("/app/plans");
  };

  const handleLogWorkout = async (day: WorkoutDay) => {
    await createLog({
      planId: id,
      notes: `Completed: ${day.label}`,
      exercisesCompleted: day.exercises.map((ex) => ({ name: ex.name, sets: ex.sets, reps: ex.reps })),
    });
    alert(`Logged "${day.label}" to your gym log.`);
  };

  return (
    <div>
      <PageHeader
        title={plan.title}
        description={plan.description ?? undefined}
        actions={
          <>
            {isOwner && (
              <Button variant="secondary" onClick={() => setShowShare((v) => !v)}>
                Share
              </Button>
            )}
            {canEdit && dirty && (
              <Button onClick={handleSave} disabled={saving}>
                {saving ? "Saving…" : "Save changes"}
              </Button>
            )}
            {isOwner && (
              <Button variant="danger" onClick={handleDelete}>
                Delete
              </Button>
            )}
          </>
        }
      />

      <div className="flex items-center gap-2 mb-6 flex-wrap">
        {plan.isAiGenerated && <Badge>AI generated</Badge>}
        {plan.goal && <Badge tone="ink">{plan.goal.replace(/_/g, " ")}</Badge>}
        {plan.difficulty && <Badge tone="ink">{plan.difficulty}</Badge>}
        <span className="text-xs text-ink-400">
          Owner: {plan.owner?.name} {plan.members.length > 0 && `· ${plan.members.length} collaborator(s)`}
        </span>
      </div>

      {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-4">{error}</p>}

      {showShare && isOwner && id && <SharePanel planId={id} plan={plan} onChanged={load} />}

      <div className="space-y-5">
        {days.map((day, dayIdx) => (
          <Card key={dayIdx} className="p-5">
            <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
              <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                {canEdit ? (
                  <>
                    <Select className="w-28" value={day.dayOfWeek} onChange={(e) => updateDay(dayIdx, { dayOfWeek: Number(e.target.value) })}>
                      {DAY_NAMES.map((n, i) => (
                        <option key={i} value={i}>
                          {n}
                        </option>
                      ))}
                    </Select>
                    <Input className="flex-1" value={day.label} onChange={(e) => updateDay(dayIdx, { label: e.target.value })} />
                  </>
                ) : (
                  <h3 className="font-semibold text-ink-900">
                    {DAY_NAMES[day.dayOfWeek]} · {day.label}
                  </h3>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="secondary" onClick={() => handleLogWorkout(day)}>
                  Log this session
                </Button>
                {canEdit && (
                  <Button size="sm" variant="ghost" onClick={() => removeDay(dayIdx)}>
                    Remove day
                  </Button>
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-ink-400 text-xs uppercase tracking-wide">
                    <th className="pb-2 pr-2">Exercise</th>
                    <th className="pb-2 px-2 w-20">Sets</th>
                    <th className="pb-2 px-2 w-28">Reps</th>
                    <th className="pb-2 px-2 w-24">Rest (s)</th>
                    {canEdit && <th className="pb-2 w-10" />}
                  </tr>
                </thead>
                <tbody>
                  {day.exercises.map((ex, exIdx) => (
                    <tr key={exIdx} className="border-t border-ink-100">
                      <td className="py-2 pr-2">
                        {canEdit ? (
                          <Input value={ex.name} onChange={(e) => updateExercise(dayIdx, exIdx, { name: e.target.value })} />
                        ) : (
                          <span className="text-ink-800">{ex.name}</span>
                        )}
                        {ex.muscleGroup && <span className="text-xs text-ink-400 block">{ex.muscleGroup}</span>}
                      </td>
                      <td className="py-2 px-2">
                        {canEdit ? (
                          <Input
                            type="number"
                            min={1}
                            value={ex.sets}
                            onChange={(e) => updateExercise(dayIdx, exIdx, { sets: Number(e.target.value) })}
                          />
                        ) : (
                          ex.sets
                        )}
                      </td>
                      <td className="py-2 px-2">
                        {canEdit ? (
                          <Input value={ex.reps} onChange={(e) => updateExercise(dayIdx, exIdx, { reps: e.target.value })} />
                        ) : (
                          ex.reps
                        )}
                      </td>
                      <td className="py-2 px-2">
                        {canEdit ? (
                          <Input
                            type="number"
                            min={0}
                            value={ex.restSeconds ?? 60}
                            onChange={(e) => updateExercise(dayIdx, exIdx, { restSeconds: Number(e.target.value) })}
                          />
                        ) : (
                          ex.restSeconds ?? "—"
                        )}
                      </td>
                      {canEdit && (
                        <td className="py-2 text-right">
                          <button onClick={() => removeExercise(dayIdx, exIdx)} className="text-ink-400 hover:text-red-600">
                            ✕
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
              {day.exercises.length === 0 && <p className="text-sm text-ink-400 py-3">No exercises yet.</p>}
            </div>

            {canEdit && (
              <Button size="sm" variant="ghost" className="mt-3" onClick={() => addExercise(dayIdx)}>
                + Add exercise
              </Button>
            )}
          </Card>
        ))}
      </div>

      {canEdit && (
        <Button variant="secondary" className="mt-5" onClick={addDay}>
          + Add training day
        </Button>
      )}
    </div>
  );
}

function SharePanel({ planId, plan, onChanged }: { planId: string; plan: WorkoutPlan; onChanged: () => void }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"collaborator" | "viewer">("collaborator");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleShare = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await sharePlan(planId, { email, role });
      setEmail("");
      onChanged();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not share plan"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-5 mb-6">
      <h3 className="font-semibold text-ink-900 mb-3">Share this plan</h3>
      <form onSubmit={handleShare} className="flex flex-col sm:flex-row gap-2 mb-4">
        <Input
          className="flex-1"
          type="email"
          required
          placeholder="friend@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Select className="sm:w-44" value={role} onChange={(e) => setRole(e.target.value as "collaborator" | "viewer")}>
          <option value="collaborator">Can edit</option>
          <option value="viewer">Can view</option>
        </Select>
        <Button type="submit" disabled={loading}>
          {loading ? "Sharing…" : "Share"}
        </Button>
      </form>
      {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-3">{error}</p>}

      {plan.members.length > 0 && (
        <ul className="space-y-2">
          {plan.members.map((m) => (
            <li key={m.id} className="flex items-center justify-between text-sm">
              <span className="text-ink-700">
                {m.user?.name} <span className="text-ink-400">({m.role})</span>
              </span>
              <button
                className="text-xs text-red-600 hover:underline"
                onClick={async () => {
                  await unsharePlan(planId, m.userId);
                  onChanged();
                }}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
