import { useEffect, useState } from 'react';
import { HeartPulse, RefreshCw, Info } from 'lucide-react';
import client from '../api/client';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input, { Label } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';

export default function AppleHealth() {
  const { user, updateUser } = useAuth();
  const [records, setRecords] = useState([]);
  const [connected, setConnected] = useState(user?.appleHealthConnected || false);
  const [lastSync, setLastSync] = useState(user?.appleHealthLastSync || null);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    activeCaloriesBurned: '',
    restingCaloriesBurned: '',
    steps: '',
    workoutType: '',
    durationMinutes: '',
  });
  const [syncing, setSyncing] = useState(false);

  const load = () =>
    client.get('/health').then(({ data }) => {
      setRecords(data.records);
      setConnected(data.connected);
      setLastSync(data.lastSync);
    });

  useEffect(load, []);

  const handleSync = async (e) => {
    e.preventDefault();
    setSyncing(true);
    try {
      await client.post('/health/sync', {
        date: form.date,
        activeCaloriesBurned: Number(form.activeCaloriesBurned) || 0,
        restingCaloriesBurned: Number(form.restingCaloriesBurned) || 0,
        steps: Number(form.steps) || 0,
        workoutType: form.workoutType,
        durationMinutes: Number(form.durationMinutes) || 0,
      });
      updateUser({ appleHealthConnected: true });
      setForm({ ...form, activeCaloriesBurned: '', restingCaloriesBurned: '', steps: '', workoutType: '', durationMinutes: '' });
      load();
    } finally {
      setSyncing(false);
    }
  };

  const handleDisconnect = async () => {
    await client.post('/health/disconnect');
    updateUser({ appleHealthConnected: false });
    setConnected(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <HeartPulse size={22} className="text-red-400" />
        <h1 className="text-2xl font-semibold text-white">Apple Health</h1>
      </div>

      <Card className="flex items-start gap-3 p-5">
        <Info size={18} className="mt-0.5 shrink-0 text-brand-400" />
        <p className="text-sm text-ink-400">
          Browsers can&apos;t talk to HealthKit directly — only a native iOS app can. To bring your Apple Health data in, set up
          an iOS Shortcut (Health data → Get Contents of URL) that <code className="rounded bg-ink-800 px-1">POST</code>s your
          daily active calories, resting calories, steps and workout type to <code className="rounded bg-ink-800 px-1">/api/health/sync</code>{' '}
          with your account token, and automate it to run whenever a workout ends. Until then, you can sync manually below.
        </p>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink-200">Connection status</h2>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                connected ? 'bg-accent-500/15 text-accent-400' : 'bg-ink-800 text-ink-500'
              }`}
            >
              {connected ? 'Connected' : 'Not connected'}
            </span>
          </div>
          {lastSync && <p className="mb-4 text-xs text-ink-500">Last synced {new Date(lastSync).toLocaleString()}</p>}
          {connected && (
            <Button variant="secondary" className="w-full" onClick={handleDisconnect}>
              Disconnect
            </Button>
          )}

          <form onSubmit={handleSync} className="mt-5 space-y-3 border-t border-ink-800 pt-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Manual sync</p>
            <div>
              <Label htmlFor="date">Date</Label>
              <Input id="date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="activeCaloriesBurned">Active kcal</Label>
                <Input
                  id="activeCaloriesBurned"
                  type="number"
                  value={form.activeCaloriesBurned}
                  onChange={(e) => setForm({ ...form, activeCaloriesBurned: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="restingCaloriesBurned">Resting kcal</Label>
                <Input
                  id="restingCaloriesBurned"
                  type="number"
                  value={form.restingCaloriesBurned}
                  onChange={(e) => setForm({ ...form, restingCaloriesBurned: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="steps">Steps</Label>
                <Input id="steps" type="number" value={form.steps} onChange={(e) => setForm({ ...form, steps: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="durationMinutes">Duration (min)</Label>
                <Input
                  id="durationMinutes"
                  type="number"
                  value={form.durationMinutes}
                  onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="workoutType">Workout type</Label>
              <Input id="workoutType" value={form.workoutType} onChange={(e) => setForm({ ...form, workoutType: e.target.value })} placeholder="e.g. Strength Training" />
            </div>
            <Button type="submit" className="w-full" disabled={syncing}>
              <RefreshCw size={16} className={syncing ? 'animate-spin' : ''} /> {syncing ? 'Syncing…' : 'Sync'}
            </Button>
          </form>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-4 text-sm font-semibold text-ink-200">Recent Apple Health data</h2>
          {records.length === 0 ? (
            <p className="text-sm text-ink-500">No health data synced yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-xs uppercase tracking-wide text-ink-500">
                    <th className="pb-2 pr-4">Date</th>
                    <th className="pb-2 pr-4">Active kcal</th>
                    <th className="pb-2 pr-4">Resting kcal</th>
                    <th className="pb-2 pr-4">Steps</th>
                    <th className="pb-2">Workout</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-800">
                  {records.map((r) => (
                    <tr key={r._id}>
                      <td className="py-2 pr-4 text-ink-300">{new Date(r.date).toLocaleDateString()}</td>
                      <td className="py-2 pr-4 text-energy-400">{r.activeCaloriesBurned}</td>
                      <td className="py-2 pr-4 text-ink-400">{r.restingCaloriesBurned}</td>
                      <td className="py-2 pr-4 text-ink-400">{r.steps}</td>
                      <td className="py-2 text-ink-400">{r.workoutType || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
