import { FormEvent, useEffect, useMemo, useState } from "react";
import { checkInToday, deleteCheckIn, listCheckIns, CheckInsResponse } from "../api/checkins";
import { createLog, listLogs } from "../api/logs";
import { WorkoutLog } from "../api/types";
import { Button, Card, Input, Label, PageHeader, Spinner, Textarea } from "../components/ui";
import { apiErrorMessage } from "../api/client";

export default function GymLog() {
  const [data, setData] = useState<CheckInsResponse | null>(null);
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showLogForm, setShowLogForm] = useState(false);

  const load = async () => {
    setLoading(true);
    const [c, l] = await Promise.all([listCheckIns(), listLogs(20)]);
    setData(c);
    setLogs(l);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const todayKey = new Date().toISOString().slice(0, 10);
  const checkedInToday = data?.checkIns.some((c) => c.date.slice(0, 10) === todayKey);

  const handleCheckIn = async () => {
    setError(null);
    try {
      await checkInToday();
      await load();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not check in"));
    }
  };

  const checkInDates = useMemo(() => new Set(data?.checkIns.map((c) => c.date.slice(0, 10))), [data]);

  return (
    <div>
      <PageHeader
        title="Gym Log"
        description="Track the days you train and log what you did."
        actions={
          <>
            <Button variant="secondary" onClick={() => setShowLogForm((v) => !v)}>
              Log a workout
            </Button>
            <Button disabled={checkedInToday} onClick={handleCheckIn}>
              {checkedInToday ? "Checked in ✓" : "Check in today"}
            </Button>
          </>
        }
      />

      {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-4">{error}</p>}

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <Card className="p-5">
          <p className="text-xs font-medium text-ink-400 uppercase">Current streak</p>
          <p className="text-2xl font-bold text-brand-600 mt-1">{data?.streak.current ?? 0} days</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-ink-400 uppercase">Longest streak</p>
          <p className="text-2xl font-bold text-ink-800 mt-1">{data?.streak.longest ?? 0} days</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-ink-400 uppercase">Total check-ins</p>
          <p className="text-2xl font-bold text-ink-800 mt-1">{data?.totalCheckIns ?? 0}</p>
        </Card>
      </div>

      {showLogForm && (
        <LogWorkoutForm
          onClose={() => setShowLogForm(false)}
          onSaved={async () => {
            setShowLogForm(false);
            await load();
          }}
        />
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-8 w-8 text-brand-600" />
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h2 className="font-semibold text-ink-900 mb-4">Last 90 days</h2>
            <CalendarHeatmap dates={checkInDates} />
          </Card>

          <Card className="p-6">
            <h2 className="font-semibold text-ink-900 mb-4">Recent logged workouts</h2>
            {logs.length === 0 ? (
              <p className="text-sm text-ink-500">No workouts logged yet.</p>
            ) : (
              <ul className="divide-y divide-ink-100">
                {logs.map((log) => (
                  <li key={log.id} className="py-3 text-sm flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-ink-900">{log.plan?.title ?? log.notes ?? "Workout"}</p>
                      <p className="text-xs text-ink-400">{new Date(log.date).toLocaleString()}</p>
                      {log.exercisesCompleted?.length > 0 && (
                        <p className="text-xs text-ink-500 mt-1">
                          {log.exercisesCompleted.map((e) => e.name).join(", ")}
                        </p>
                      )}
                    </div>
                    <div className="text-xs text-ink-500 text-right shrink-0">
                      {log.durationMinutes && <p>{log.durationMinutes} min</p>}
                      {log.caloriesBurned && <p>{log.caloriesBurned} kcal</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

function CalendarHeatmap({ dates }: { dates: Set<string> | undefined }) {
  const days = useMemo(() => {
    const arr: string[] = [];
    const today = new Date();
    for (let i = 89; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      arr.push(d.toISOString().slice(0, 10));
    }
    return arr;
  }, []);

  return (
    <div className="grid grid-cols-15 gap-1" style={{ gridTemplateColumns: "repeat(15, minmax(0, 1fr))" }}>
      {days.map((d) => (
        <div
          key={d}
          title={d}
          className={`aspect-square rounded-sm ${dates?.has(d) ? "bg-brand-500" : "bg-ink-100"}`}
        />
      ))}
    </div>
  );
}

function LogWorkoutForm({ onSaved, onClose }: { onSaved: () => void; onClose: () => void }) {
  const [durationMinutes, setDurationMinutes] = useState("");
  const [caloriesBurned, setCaloriesBurned] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await createLog({
        durationMinutes: durationMinutes ? Number(durationMinutes) : undefined,
        caloriesBurned: caloriesBurned ? Number(caloriesBurned) : undefined,
        notes: notes || undefined,
      });
      onSaved();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not save workout"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 mb-6">
      <h2 className="font-semibold text-ink-900 mb-4">Log a freeform workout</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="duration">Duration (minutes)</Label>
            <Input id="duration" type="number" min={0} value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="calories">Calories burned</Label>
            <Input id="calories" type="number" min={0} value={caloriesBurned} onChange={(e) => setCaloriesBurned(e.target.value)} />
          </div>
        </div>
        <div>
          <Label htmlFor="notes">Notes</Label>
          <Textarea id="notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What did you train today?" />
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
        <div className="flex gap-2">
          <Button type="submit" disabled={loading}>
            {loading ? "Saving…" : "Save workout"}
          </Button>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
