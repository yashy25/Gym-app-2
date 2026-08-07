import { FormEvent, useEffect, useState } from "react";
import { HealthApi } from "../api/endpoints";
import type { HealthSyncEntry } from "../types";
import { StatCard } from "../components/StatCard";
import { Spinner } from "../components/LoadingScreen";
import { useAuth } from "../context/AuthContext";

function todayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

export default function AppleHealth() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<HealthSyncEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [date, setDate] = useState(todayInputValue());
  const [workoutType, setWorkoutType] = useState("");
  const [duration, setDuration] = useState<number | "">("");
  const [calories, setCalories] = useState<number | "">("");
  const [saving, setSaving] = useState(false);

  const syncUrl = `${window.location.origin}/api/health-sync/apple-health/sync`;

  async function refresh() {
    const res = await HealthApi.list();
    setEntries(res.entries);
    setTotal(res.totalCaloriesBurned);
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (calories === "") return;
    setSaving(true);
    try {
      await HealthApi.manualEntry({
        date: new Date(date).toISOString(),
        workoutType: workoutType || undefined,
        durationMinutes: duration === "" ? undefined : duration,
        caloriesBurned: calories,
      });
      setWorkoutType("");
      setDuration("");
      setCalories("");
      refresh();
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    await HealthApi.remove(id);
    refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Apple Health</h1>
        <p className="mt-1 text-slate-500">Bring in calories burned from your Apple Watch and Health app workouts.</p>
      </div>

      <StatCard icon="🔥" label="Total calories burned synced" value={`${total}`} />

      <div className="card border border-brand-100 bg-brand-50/40">
        <h2 className="font-semibold text-ink-900">How to connect Apple Health</h2>
        <p className="mt-2 text-sm text-slate-600">
          Browsers can't read HealthKit data directly — Apple only allows native iOS apps to access it. The
          recommended way to sync your Apple Watch / Health app calories into PeakTogether is with a free Apple
          Shortcut that runs automatically after each workout:
        </p>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-slate-600">
          <li>Open the Shortcuts app on your iPhone and create a new automation for "Workout Completed".</li>
          <li>
            Add a "Get Health Sample" action for <em>Active Energy Burned</em>, then a "Get Contents of URL" action.
          </li>
          <li>
            First have the shortcut call <code>POST /api/auth/login</code> with your email and password to get an
            access token, then add a "Get Contents of URL" action to <code>POST</code> the workout to the sync
            endpoint below with <code>Authorization: Bearer &lt;access token&gt;</code>.
          </li>
          <li>The shortcut posts your workout's calories, duration, and type straight into your log below.</li>
        </ol>
        <div className="mt-3 rounded-lg bg-white p-3 font-mono text-xs text-slate-600 ring-1 ring-slate-200">
          POST {syncUrl}
          <br />
          {`{ "entries": [{ "date": "...", "workoutType": "Running", "durationMinutes": 32, "caloriesBurned": 410 }] }`}
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Signed in as <strong>{user?.email}</strong>. Prefer not to set up automation? Log workouts manually below.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="card space-y-4">
          <h2 className="font-semibold text-ink-900">Log manually</h2>
          <div>
            <label className="label">Date</label>
            <input type="date" required className="input" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <label className="label">Workout type</label>
            <input
              className="input"
              value={workoutType}
              onChange={(e) => setWorkoutType(e.target.value)}
              placeholder="Running, Cycling, Strength…"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Duration (min)</label>
              <input
                type="number"
                className="input"
                value={duration}
                onChange={(e) => setDuration(e.target.value ? Number(e.target.value) : "")}
              />
            </div>
            <div>
              <label className="label">Calories burned</label>
              <input
                type="number"
                required
                className="input"
                value={calories}
                onChange={(e) => setCalories(e.target.value ? Number(e.target.value) : "")}
              />
            </div>
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving && <Spinner />} Add entry
          </button>
        </form>

        <div className="card lg:col-span-2">
          <h2 className="mb-4 font-semibold text-ink-900">Synced activity</h2>
          {loading ? (
            <div className="flex justify-center py-8 text-slate-400">
              <Spinner />
            </div>
          ) : entries.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No Apple Health activity yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {entries.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium text-ink-900">
                      {entry.workoutType ?? "Workout"}{" "}
                      <span className="ml-1 text-xs font-normal text-slate-400">
                        {entry.source === "APPLE_HEALTH" ? "· Apple Health" : "· manual"}
                      </span>
                    </p>
                    <p className="text-sm text-slate-500">
                      {new Date(entry.date).toLocaleDateString()} ·{" "}
                      {entry.durationMinutes ? `${entry.durationMinutes} min · ` : ""}
                      {entry.caloriesBurned} kcal
                    </p>
                  </div>
                  <button onClick={() => remove(entry.id)} className="text-xs text-slate-400 hover:text-red-600">
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
