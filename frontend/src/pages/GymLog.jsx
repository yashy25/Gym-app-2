import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Plus, Trash2, Flame } from 'lucide-react';
import client from '../api/client';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input, { Label, Select, Textarea } from '../components/ui/Input';

export default function GymLog() {
  const location = useLocation();
  const [logs, setLogs] = useState([]);
  const [plans, setPlans] = useState([]);
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    workoutPlan: location.state?.planId || '',
    dayFocus: '',
    durationMinutes: 60,
    caloriesBurned: '',
    notes: '',
  });
  const [saving, setSaving] = useState(false);

  const load = () => {
    client.get('/gym-logs').then(({ data }) => setLogs(data.logs));
    client.get('/gym-logs/stats').then(({ data }) => setStats(data));
  };

  useEffect(() => {
    load();
    client.get('/workout-plans').then(({ data }) => setPlans(data.plans));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await client.post('/gym-logs', {
        ...form,
        workoutPlan: form.workoutPlan || undefined,
        caloriesBurned: form.caloriesBurned ? Number(form.caloriesBurned) : estimateCalories(form.durationMinutes),
        caloriesSource: form.caloriesBurned ? 'manual' : 'estimated',
      });
      setForm({ ...form, dayFocus: '', notes: '', caloriesBurned: '' });
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    await client.delete(`/gym-logs/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Gym Log</h1>
        <p className="mt-1 text-sm text-ink-400">Check in every time you train and watch your streak grow.</p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <MiniStat label="Streak" value={`${stats.currentStreakDays}d`} />
          <MiniStat label="This week" value={stats.workoutsThisWeek} />
          <MiniStat label="This month" value={stats.workoutsThisMonth} />
          <MiniStat label="All time" value={stats.totalWorkouts} />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-1">
          <h2 className="mb-4 text-sm font-semibold text-ink-200">Log a session</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <Label htmlFor="date">Date</Label>
              <Input id="date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="workoutPlan">Plan (optional)</Label>
              <Select id="workoutPlan" value={form.workoutPlan} onChange={(e) => setForm({ ...form, workoutPlan: e.target.value })}>
                <option value="">None</option>
                {plans.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.title}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="dayFocus">Focus</Label>
              <Input id="dayFocus" value={form.dayFocus} onChange={(e) => setForm({ ...form, dayFocus: e.target.value })} placeholder="e.g. Push day" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="durationMinutes">Duration (min)</Label>
                <Input
                  id="durationMinutes"
                  type="number"
                  value={form.durationMinutes}
                  onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
                />
              </div>
              <div>
                <Label htmlFor="caloriesBurned">Calories (optional)</Label>
                <Input
                  id="caloriesBurned"
                  type="number"
                  placeholder="auto-estimate"
                  value={form.caloriesBurned}
                  onChange={(e) => setForm({ ...form, caloriesBurned: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
            <Button type="submit" className="w-full" disabled={saving}>
              <Plus size={16} /> {saving ? 'Logging…' : 'Log workout'}
            </Button>
          </form>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-4 text-sm font-semibold text-ink-200">History</h2>
          {logs.length === 0 ? (
            <p className="text-sm text-ink-500">No sessions logged yet.</p>
          ) : (
            <div className="space-y-2">
              {logs.map((log) => (
                <div key={log._id} className="flex items-center justify-between rounded-lg border border-ink-800 p-3">
                  <div>
                    <p className="text-sm font-medium text-ink-100">{log.dayFocus || log.workoutPlan?.title || 'Workout'}</p>
                    <p className="text-xs text-ink-500">
                      {new Date(log.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} ·{' '}
                      {log.durationMinutes} min
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1 text-xs text-energy-400">
                      <Flame size={12} /> {log.caloriesBurned || 0} kcal
                    </span>
                    <button onClick={() => handleDelete(log._id)} className="text-ink-600 hover:text-red-400">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function estimateCalories(minutes) {
  return Math.round((minutes || 60) * 7);
}

function MiniStat({ label, value }) {
  return (
    <Card className="p-4 text-center">
      <p className="text-xl font-semibold text-white">{value}</p>
      <p className="text-xs text-ink-500">{label}</p>
    </Card>
  );
}
