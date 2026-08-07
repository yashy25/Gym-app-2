import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api, apiErrorMessage } from '../api/client';
import { GymLog, GymStats, WorkoutPlan } from '../types';
import { todayKey, formatDate } from '../utils/date';
import Spinner from '../components/Spinner';
import StatCard from '../components/StatCard';
import { IconCalendarCheck, IconFlame, IconClipboard, IconTrash } from '../components/icons';

export default function GymLogPage() {
  const location = useLocation() as { state?: { planId?: string } };

  const [logs, setLogs] = useState<GymLog[]>([]);
  const [stats, setStats] = useState<GymStats | null>(null);
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState(todayKey());
  const [planId, setPlanId] = useState(location.state?.planId ?? '');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [caloriesBurned, setCaloriesBurned] = useState('');
  const [notes, setNotes] = useState('');

  async function loadAll() {
    const [logsRes, statsRes, plansRes] = await Promise.all([
      api.get('/logs'),
      api.get('/logs/stats'),
      api.get('/plans'),
    ]);
    setLogs(logsRes.data.logs);
    setStats(statsRes.data);
    setPlans(plansRes.data.plans);
  }

  useEffect(() => {
    loadAll().finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await api.post('/logs', {
        date,
        planId: planId || null,
        durationMinutes: durationMinutes ? parseInt(durationMinutes, 10) : null,
        caloriesBurned: caloriesBurned ? parseInt(caloriesBurned, 10) : null,
        notes: notes || null,
      });
      setNotes('');
      setCaloriesBurned('');
      await loadAll();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await api.delete(`/logs/${id}`);
    await loadAll();
  }

  if (loading) return <div className="flex justify-center py-24"><Spinner className="h-8 w-8" /></div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Gym log</h1>
        <p className="mt-1 text-ink-400">Log every session and keep your streak going.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={IconCalendarCheck} label="Current streak" value={`${stats?.currentStreak ?? 0} days`} />
        <StatCard icon={IconClipboard} label="Total visits" value={stats?.totalVisits ?? 0} accent="blue" />
        <StatCard icon={IconFlame} label="This week" value={stats?.visitsThisWeek ?? 0} accent="amber" />
        <StatCard icon={IconCalendarCheck} label="Days logged" value={stats?.uniqueDaysLogged ?? 0} accent="rose" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="card space-y-4 p-6">
          <h2 className="font-semibold text-white">Log a visit</h2>
          <div>
            <label className="label">Date</label>
            <input type="date" required className="input" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <label className="label">Plan (optional)</label>
            <select className="input" value={planId} onChange={(e) => setPlanId(e.target.value)}>
              <option value="">No specific plan</option>
              {plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Duration (min)</label>
              <input type="number" min={0} className="input" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} />
            </div>
            <div>
              <label className="label">Calories burned</label>
              <input type="number" min={0} className="input" value={caloriesBurned} onChange={(e) => setCaloriesBurned(e.target.value)} placeholder="optional" />
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input min-h-[70px]" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="How did it go?" />
          </div>
          {error && <p className="rounded-lg bg-red-950/40 px-3 py-2 text-sm text-red-300">{error}</p>}
          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? <Spinner className="h-4 w-4 border-ink-950/40 border-t-ink-950" /> : 'Save visit'}
          </button>
        </form>

        <div className="card p-6 lg:col-span-2">
          <h2 className="mb-4 font-semibold text-white">History</h2>
          {logs.length === 0 ? (
            <p className="text-ink-400">No visits logged yet.</p>
          ) : (
            <div className="space-y-3">
              {logs.map((log) => (
                <div key={log.id} className="flex items-center justify-between rounded-xl border border-ink-800 bg-ink-900/40 p-4">
                  <div>
                    <p className="font-medium text-white">{formatDate(log.date)}</p>
                    <p className="text-sm text-ink-400">
                      {log.plan?.name ?? 'No plan'}
                      {log.durationMinutes ? ` · ${log.durationMinutes} min` : ''}
                      {log.caloriesBurned ? ` · ${log.caloriesBurned} kcal` : ''}
                    </p>
                    {log.notes && <p className="mt-1 text-sm text-ink-500">{log.notes}</p>}
                  </div>
                  <button onClick={() => handleDelete(log.id)} className="text-ink-500 hover:text-red-400">
                    <IconTrash className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
