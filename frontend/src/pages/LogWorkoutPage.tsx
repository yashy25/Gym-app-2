import { useEffect, useState } from "react";
import { api, apiErrorMessage } from "../api/client";
import { WorkoutLog, WorkoutPlan } from "../types";

export default function LogWorkoutPage() {
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [planId, setPlanId] = useState("");
  const [durationMinutes, setDurationMinutes] = useState<number | "">("");
  const [caloriesBurned, setCaloriesBurned] = useState<number | "">("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function load() {
    Promise.all([api.get("/workout-logs"), api.get("/workout-plans")]).then(([logsRes, plansRes]) => {
      setLogs(logsRes.data.logs);
      setPlans(plansRes.data.plans);
      setLoading(false);
    });
  }

  useEffect(load, []);

  async function handleCheckIn() {
    setSaving(true);
    setError(null);
    try {
      await api.post("/workout-logs", {
        planId: planId || undefined,
        durationMinutes: durationMinutes === "" ? undefined : durationMinutes,
        caloriesBurned: caloriesBurned === "" ? undefined : caloriesBurned,
        notes: notes || undefined,
      });
      setPlanId("");
      setDurationMinutes("");
      setCaloriesBurned("");
      setNotes("");
      load();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not log workout"));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await api.delete(`/workout-logs/${id}`);
    setLogs((prev) => prev.filter((l) => l.id !== id));
  }

  const groupedByDate = groupByDate(logs);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Log a Workout</h1>
        <p className="text-neutral-500">Check in every time you hit the gym to keep your streak alive.</p>
      </div>

      <div className="card space-y-4 p-6">
        <h2 className="font-semibold text-neutral-900">Today's session</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Plan used (optional)</label>
            <select className="input" value={planId} onChange={(e) => setPlanId(e.target.value)}>
              <option value="">Freestyle / no plan</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Duration (minutes)</label>
            <input
              type="number"
              className="input"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value === "" ? "" : Number(e.target.value))}
              placeholder="60"
            />
          </div>
          <div>
            <label className="label">Calories burned (optional)</label>
            <input
              type="number"
              className="input"
              value={caloriesBurned}
              onChange={(e) => setCaloriesBurned(e.target.value === "" ? "" : Number(e.target.value))}
              placeholder="450"
            />
          </div>
        </div>
        <div>
          <label className="label">Notes (optional)</label>
          <textarea className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Felt strong today, hit a new PR on squats" />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button onClick={handleCheckIn} disabled={saving} className="btn-primary w-full sm:w-auto">
          {saving ? "Logging…" : "✓ Check in"}
        </button>
      </div>

      <div>
        <h2 className="mb-3 font-semibold text-neutral-900">History</h2>
        {loading ? (
          <p className="text-neutral-500">Loading…</p>
        ) : logs.length === 0 ? (
          <div className="card p-8 text-center text-sm text-neutral-500">No workouts logged yet.</div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedByDate).map(([date, dayLogs]) => (
              <div key={date}>
                <p className="mb-2 text-sm font-semibold text-neutral-500">{date}</p>
                <div className="card divide-y divide-neutral-100">
                  {dayLogs.map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-4">
                      <div>
                        <p className="font-medium text-neutral-900">{log.plan?.name ?? "Freestyle session"}</p>
                        <p className="text-sm text-neutral-500">
                          {log.durationMinutes ? `${log.durationMinutes} min` : ""}
                          {log.caloriesBurned ? ` · ${log.caloriesBurned} kcal burned` : ""}
                          {log.notes ? ` · ${log.notes}` : ""}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDelete(log.id)}
                        className="text-sm font-medium text-neutral-400 hover:text-red-600"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function groupByDate(logs: WorkoutLog[]) {
  const groups: Record<string, WorkoutLog[]> = {};
  for (const log of logs) {
    const key = new Date(log.date).toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    groups[key] = groups[key] ? [...groups[key], log] : [log];
  }
  return groups;
}
