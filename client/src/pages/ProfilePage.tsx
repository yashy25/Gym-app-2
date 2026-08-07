import { useEffect, useRef, useState } from 'react';
import { api, apiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ActivityLevel, ExperienceLevel, Goal } from '../types';
import Spinner from '../components/Spinner';
import { IconApple } from '../components/icons';

const GOALS: { value: Goal; label: string }[] = [
  { value: 'BUILD_MUSCLE', label: 'Build muscle' },
  { value: 'LOSE_WEIGHT', label: 'Lose weight' },
  { value: 'ENDURANCE', label: 'Improve endurance' },
  { value: 'MAINTAIN', label: 'Maintain fitness' },
  { value: 'GENERAL_FITNESS', label: 'General fitness' },
];
const LEVELS: { value: ExperienceLevel; label: string }[] = [
  { value: 'BEGINNER', label: 'Beginner' },
  { value: 'INTERMEDIATE', label: 'Intermediate' },
  { value: 'ADVANCED', label: 'Advanced' },
];
const ACTIVITY: { value: ActivityLevel; label: string }[] = [
  { value: 'SEDENTARY', label: 'Sedentary' },
  { value: 'LIGHT', label: 'Lightly active' },
  { value: 'MODERATE', label: 'Moderately active' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'VERY_ACTIVE', label: 'Very active' },
];

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [age, setAge] = useState(user?.age?.toString() ?? '');
  const [weightKg, setWeightKg] = useState(user?.weightKg?.toString() ?? '');
  const [heightCm, setHeightCm] = useState(user?.heightCm?.toString() ?? '');
  const [gender, setGender] = useState(user?.gender ?? '');
  const [goal, setGoal] = useState<Goal>(user?.goal ?? 'GENERAL_FITNESS');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(user?.activityLevel ?? 'MODERATE');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(user?.experienceLevel ?? 'BEGINNER');
  const [dailyCalorieGoal, setDailyCalorieGoal] = useState(user?.dailyCalorieGoal?.toString() ?? '');

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [healthStatus, setHealthStatus] = useState<{ connected: boolean; lastImportAt: string | null } | null>(null);
  const [importing, setImporting] = useState(false);
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.get('/health/apple/status').then(({ data }) => setHealthStatus(data));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    setSaved(false);
    try {
      const { data } = await api.put('/users/me', {
        name,
        age: age ? parseInt(age, 10) : null,
        weightKg: weightKg ? parseFloat(weightKg) : null,
        heightCm: heightCm ? parseFloat(heightCm) : null,
        gender: gender || null,
        goal,
        activityLevel,
        experienceLevel,
        dailyCalorieGoal: dailyCalorieGoal ? parseInt(dailyCalorieGoal, 10) : null,
      });
      setUser(data.user);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function toggleAppleHealth(connected: boolean) {
    const { data } = await api.post('/health/apple/connect', { connected });
    setUser(data.user);
    setHealthStatus((s) => (s ? { ...s, connected } : s));
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportMsg(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await api.post('/health/apple/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setImportMsg(`Imported ${data.imported} entr${data.imported === 1 ? 'y' : 'ies'} from Apple Health.`);
      const status = await api.get('/health/apple/status');
      setHealthStatus(status.data);
    } catch (err) {
      setImportMsg(apiErrorMessage(err));
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Profile & settings</h1>
        <p className="mt-1 text-ink-400">Keep this up to date — it powers your AI-generated plans and calorie goal.</p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4 p-6">
        <div>
          <label className="label">Name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input opacity-60" value={user?.email} disabled />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className="label">Age</label>
            <input type="number" className="input" value={age} onChange={(e) => setAge(e.target.value)} />
          </div>
          <div>
            <label className="label">Weight (kg)</label>
            <input type="number" className="input" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
          </div>
          <div>
            <label className="label">Height (cm)</label>
            <input type="number" className="input" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} />
          </div>
          <div>
            <label className="label">Gender</label>
            <input className="input" value={gender ?? ''} onChange={(e) => setGender(e.target.value)} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Goal</label>
            <select className="input" value={goal} onChange={(e) => setGoal(e.target.value as Goal)}>
              {GOALS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Experience</label>
            <select className="input" value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}>
              {LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Activity level</label>
            <select className="input" value={activityLevel} onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}>
              {ACTIVITY.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="label">Daily calorie goal</label>
          <input type="number" className="input" value={dailyCalorieGoal} onChange={(e) => setDailyCalorieGoal(e.target.value)} placeholder="e.g. 2200" />
        </div>

        {error && <p className="rounded-lg bg-red-950/40 px-3 py-2 text-sm text-red-300">{error}</p>}

        <button type="submit" disabled={saving} className="btn-primary w-full">
          {saving ? <Spinner className="h-4 w-4 border-ink-950/40 border-t-ink-950" /> : saved ? 'Saved!' : 'Save changes'}
        </button>
      </form>

      <div className="card p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-800 text-white">
            <IconApple className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-semibold text-white">Apple Health</h2>
            <p className="text-sm text-ink-400">
              {healthStatus?.connected ? 'Connected' : 'Not connected'}
              {healthStatus?.lastImportAt && ` · last import ${new Date(healthStatus.lastImportAt).toLocaleDateString()}`}
            </p>
          </div>
          <label className="ml-auto inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              className="peer sr-only"
              checked={!!healthStatus?.connected}
              onChange={(e) => toggleAppleHealth(e.target.checked)}
            />
            <div className="h-6 w-11 rounded-full bg-ink-700 transition peer-checked:bg-brand-500 relative after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
          </label>
        </div>

        <div className="rounded-xl border border-ink-800 bg-ink-900/40 p-4 text-sm text-ink-400">
          <p className="mb-2 text-ink-300">
            HealthKit only exposes workout data to native iOS apps, so a browser can't read it directly. Two ways to
            bring your Apple Health calorie burn into SweatSync:
          </p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>iPhone Health app → profile icon → <em>Export All Health Data</em> → upload the <code>export.xml</code> file below.</li>
            <li>Use a Shortcuts automation to POST daily workout summaries as JSON to this account (see README).</li>
          </ol>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <input ref={fileRef} type="file" accept=".xml,.json" onChange={handleImport} className="hidden" id="apple-import" />
          <label htmlFor="apple-import" className="btn-secondary cursor-pointer">
            {importing ? <Spinner className="h-4 w-4 border-ink-950/40 border-t-ink-950" /> : 'Import Apple Health file'}
          </label>
          {importMsg && <p className="text-sm text-ink-300">{importMsg}</p>}
        </div>
      </div>
    </div>
  );
}
