import { FormEvent, useEffect, useState } from "react";
import { GymLogApi } from "../api/endpoints";
import type { GymCheckIn } from "../types";
import { StatCard } from "../components/StatCard";
import { Spinner } from "../components/LoadingScreen";

function todayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

export default function GymLog() {
  const [checkIns, setCheckIns] = useState<GymCheckIn[]>([]);
  const [streak, setStreak] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [date, setDate] = useState(todayInputValue());
  const [duration, setDuration] = useState<number | "">("");
  const [calories, setCalories] = useState<number | "">("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  async function refresh() {
    const [logs, streakRes] = await Promise.all([GymLogApi.list(), GymLogApi.streak()]);
    setCheckIns(logs.checkIns);
    setStreak(streakRes.streak);
    setTotal(streakRes.totalCheckIns);
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await GymLogApi.create({
        date: new Date(date).toISOString(),
        durationMinutes: duration === "" ? undefined : duration,
        caloriesBurned: calories === "" ? undefined : calories,
        notes: notes || undefined,
      });
      setDuration("");
      setCalories("");
      setNotes("");
      refresh();
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    await GymLogApi.remove(id);
    refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Gym Log</h1>
        <p className="mt-1 text-slate-500">Check in every time you train and watch your streak grow.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard icon="🔥" label="Current streak" value={`${streak} day${streak === 1 ? "" : "s"}`} />
        <StatCard icon="📈" label="Total check-ins" value={`${total}`} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="card space-y-4 lg:col-span-1">
          <h2 className="font-semibold text-ink-900">Log a session</h2>
          <div>
            <label className="label">Date</label>
            <input type="date" required className="input" value={date} onChange={(e) => setDate(e.target.value)} />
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
              <label className="label">Calories</label>
              <input
                type="number"
                className="input"
                value={calories}
                onChange={(e) => setCalories(e.target.value ? Number(e.target.value) : "")}
              />
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving && <Spinner />} Log check-in
          </button>
        </form>

        <div className="card lg:col-span-2">
          <h2 className="mb-4 font-semibold text-ink-900">History</h2>
          {loading ? (
            <div className="flex justify-center py-8 text-slate-400">
              <Spinner />
            </div>
          ) : checkIns.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No check-ins logged yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {checkIns.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium text-ink-900">
                      {new Date(c.date).toLocaleDateString(undefined, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                      {c.plan && <span className="ml-2 text-xs text-slate-400">{c.plan.name}</span>}
                    </p>
                    <p className="text-sm text-slate-500">
                      {c.durationMinutes ? `${c.durationMinutes} min` : ""}
                      {c.durationMinutes && c.caloriesBurned ? " · " : ""}
                      {c.caloriesBurned ? `${c.caloriesBurned} kcal` : ""}
                      {c.notes ? ` · ${c.notes}` : ""}
                    </p>
                  </div>
                  <button onClick={() => remove(c.id)} className="text-xs text-slate-400 hover:text-red-600">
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
