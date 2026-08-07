import { useEffect, useState } from "react";
import * as checkinsApi from "../api/checkins";
import { CheckIn } from "../types";

export function GymLog() {
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [stats, setStats] = useState<{ currentStreak: number; totalCheckIns: number; last30Days: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [durationMinutes, setDurationMinutes] = useState<number | "">("");
  const [caloriesBurned, setCaloriesBurned] = useState<number | "">("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [c, s] = await Promise.all([checkinsApi.listCheckIns(), checkinsApi.getCheckInStats()]);
    setCheckIns(c);
    setStats(s);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleLog = async () => {
    setSaving(true);
    try {
      await checkinsApi.createCheckIn({
        durationMinutes: durationMinutes === "" ? undefined : durationMinutes,
        caloriesBurned: caloriesBurned === "" ? undefined : caloriesBurned,
        notes: notes || undefined,
      });
      setDurationMinutes("");
      setCaloriesBurned("");
      setNotes("");
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await checkinsApi.deleteCheckIn(id);
    await load();
  };

  const last30 = buildCalendar(checkIns);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Gym Log</h1>
        <p className="text-slate-500">Track every session and keep your streak going.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <p className="text-sm font-medium text-slate-500">Current streak</p>
          <p className="mt-1 text-2xl font-bold text-brand-600">{stats?.currentStreak ?? "–"} days</p>
        </div>
        <div className="card p-5">
          <p className="text-sm font-medium text-slate-500">Last 30 days</p>
          <p className="mt-1 text-2xl font-bold text-slate-700">{stats?.last30Days ?? "–"}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm font-medium text-slate-500">All-time check-ins</p>
          <p className="mt-1 text-2xl font-bold text-slate-700">{stats?.totalCheckIns ?? "–"}</p>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="mb-4 text-lg font-semibold">Log a session</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="label">Duration (min)</label>
            <input type="number" min={1} className="input" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value ? Number(e.target.value) : "")} />
          </div>
          <div>
            <label className="label">Calories burned</label>
            <input type="number" min={0} className="input" value={caloriesBurned} onChange={(e) => setCaloriesBurned(e.target.value ? Number(e.target.value) : "")} />
          </div>
          <div>
            <label className="label">Notes</label>
            <input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Leg day, felt strong" />
          </div>
        </div>
        <button className="btn-primary mt-4" onClick={handleLog} disabled={saving}>
          {saving ? "Logging…" : "Log check-in"}
        </button>
      </div>

      <div className="card p-6">
        <h2 className="mb-4 text-lg font-semibold">Last 30 days</h2>
        <div className="grid grid-cols-10 gap-1.5">
          {last30.map((day) => (
            <div
              key={day.dateKey}
              title={day.dateKey}
              className={`aspect-square rounded ${day.checkedIn ? "bg-brand-500" : "bg-slate-100"}`}
            />
          ))}
        </div>
      </div>

      <div className="card p-6">
        <h2 className="mb-4 text-lg font-semibold">History</h2>
        {loading ? (
          <p className="text-slate-500">Loading…</p>
        ) : checkIns.length === 0 ? (
          <p className="text-sm text-slate-400">No check-ins yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {checkIns.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-800">{new Date(c.date).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</p>
                  <p className="text-xs text-slate-400">
                    {c.durationMinutes ? `${c.durationMinutes} min` : ""} {c.caloriesBurned ? `· ${c.caloriesBurned} kcal` : ""} {c.notes ? `· ${c.notes}` : ""}
                  </p>
                </div>
                <button className="text-slate-400 hover:text-red-600" onClick={() => handleDelete(c.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function buildCalendar(checkIns: CheckIn[]) {
  const checkedInDates = new Set(checkIns.map((c) => new Date(c.date).toISOString().slice(0, 10)));
  const days: { dateKey: string; checkedIn: boolean }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({ dateKey: key, checkedIn: checkedInDates.has(key) });
  }
  return days;
}
