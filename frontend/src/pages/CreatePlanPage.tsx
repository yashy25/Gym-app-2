import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, apiErrorMessage } from "../api/client";
import { Group, WorkoutDay } from "../types";

function emptyExercise() {
  return { name: "", sets: 3, reps: "8-12", restSeconds: 60, notes: "" };
}

function emptyDay(index: number): WorkoutDay {
  return { name: `Day ${index + 1}`, exercises: [emptyExercise()] };
}

export default function CreatePlanPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [groupId, setGroupId] = useState("");
  const [groups, setGroups] = useState<Group[]>([]);
  const [days, setDays] = useState<WorkoutDay[]>([emptyDay(0)]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get("/groups").then((res) => setGroups(res.data.groups));
  }, []);

  function updateDay(dayIdx: number, patch: Partial<WorkoutDay>) {
    setDays((prev) => prev.map((d, i) => (i === dayIdx ? { ...d, ...patch } : d)));
  }

  function updateExercise(dayIdx: number, exIdx: number, patch: Partial<WorkoutDay["exercises"][number]>) {
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIdx
          ? { ...d, exercises: d.exercises.map((ex, j) => (j === exIdx ? { ...ex, ...patch } : ex)) }
          : d
      )
    );
  }

  function addDay() {
    setDays((prev) => [...prev, emptyDay(prev.length)]);
  }

  function removeDay(dayIdx: number) {
    setDays((prev) => prev.filter((_, i) => i !== dayIdx));
  }

  function addExercise(dayIdx: number) {
    setDays((prev) =>
      prev.map((d, i) => (i === dayIdx ? { ...d, exercises: [...d.exercises, emptyExercise()] } : d))
    );
  }

  function removeExercise(dayIdx: number, exIdx: number) {
    setDays((prev) =>
      prev.map((d, i) => (i === dayIdx ? { ...d, exercises: d.exercises.filter((_, j) => j !== exIdx) } : d))
    );
  }

  async function handleSubmit() {
    setError(null);
    if (!name.trim()) {
      setError("Give your plan a name");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post("/workout-plans", {
        name,
        description: description || undefined,
        groupId: groupId || undefined,
        daysPerWeek: days.length,
        days,
      });
      navigate(`/plans/${data.plan.id}`);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not create plan"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Create a workout plan</h1>
        <p className="text-neutral-500">Build a custom plan and optionally share it with a group.</p>
      </div>

      <div className="card space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Plan name</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Push Pull Legs" />
          </div>
          <div>
            <label className="label">Share with group (optional)</label>
            <select className="input" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
              <option value="">Just for me</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Description (optional)</label>
          <textarea
            className="input"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this plan for?"
          />
        </div>
      </div>

      {days.map((day, dayIdx) => (
        <div key={dayIdx} className="card space-y-4 p-6">
          <div className="flex items-center justify-between gap-3">
            <input
              className="input max-w-xs font-semibold"
              value={day.name}
              onChange={(e) => updateDay(dayIdx, { name: e.target.value })}
            />
            {days.length > 1 && (
              <button onClick={() => removeDay(dayIdx)} className="text-sm font-medium text-red-600 hover:text-red-700">
                Remove day
              </button>
            )}
          </div>

          <div className="space-y-3">
            {day.exercises.map((ex, exIdx) => (
              <div key={exIdx} className="grid grid-cols-12 items-end gap-2 rounded-lg border border-neutral-100 p-3">
                <div className="col-span-12 sm:col-span-4">
                  <label className="label !mb-1 text-xs">Exercise</label>
                  <input
                    className="input"
                    value={ex.name}
                    onChange={(e) => updateExercise(dayIdx, exIdx, { name: e.target.value })}
                    placeholder="Barbell Bench Press"
                  />
                </div>
                <div className="col-span-4 sm:col-span-2">
                  <label className="label !mb-1 text-xs">Sets</label>
                  <input
                    type="number"
                    min={1}
                    className="input"
                    value={ex.sets}
                    onChange={(e) => updateExercise(dayIdx, exIdx, { sets: Number(e.target.value) })}
                  />
                </div>
                <div className="col-span-4 sm:col-span-2">
                  <label className="label !mb-1 text-xs">Reps</label>
                  <input
                    className="input"
                    value={ex.reps}
                    onChange={(e) => updateExercise(dayIdx, exIdx, { reps: e.target.value })}
                    placeholder="8-12"
                  />
                </div>
                <div className="col-span-4 sm:col-span-2">
                  <label className="label !mb-1 text-xs">Rest (s)</label>
                  <input
                    type="number"
                    min={0}
                    className="input"
                    value={ex.restSeconds}
                    onChange={(e) => updateExercise(dayIdx, exIdx, { restSeconds: Number(e.target.value) })}
                  />
                </div>
                <div className="col-span-11 sm:col-span-1">
                  {day.exercises.length > 1 && (
                    <button
                      onClick={() => removeExercise(dayIdx, exIdx)}
                      className="w-full rounded-lg border border-neutral-200 py-2.5 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => addExercise(dayIdx)} className="btn-secondary text-sm">
            + Add exercise
          </button>
        </div>
      ))}

      <button onClick={addDay} className="btn-secondary w-full">
        + Add another day
      </button>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button onClick={handleSubmit} disabled={submitting} className="btn-primary w-full">
        {submitting ? "Creating…" : "Create plan"}
      </button>
    </div>
  );
}
