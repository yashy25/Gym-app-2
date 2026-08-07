import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, apiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ExperienceLevel, Goal } from '../types';
import Spinner from '../components/Spinner';
import { IconSparkles } from '../components/icons';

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

const EQUIPMENT_OPTIONS = [
  { value: 'full_gym', label: 'Full gym access' },
  { value: 'barbell', label: 'Barbell' },
  { value: 'dumbbell', label: 'Dumbbells' },
  { value: 'machine', label: 'Machines / cables' },
  { value: 'cardio', label: 'Cardio equipment' },
  { value: 'bodyweight', label: 'Bodyweight only' },
];

interface GeneratedExercise { name: string; sets: number; reps: string; restSeconds: number | null; notes: string | null }
interface GeneratedDay { name: string; exercises: GeneratedExercise[] }
interface GeneratedPlan { name: string; description: string; days: GeneratedDay[] }

export default function AiGeneratorPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [goal, setGoal] = useState<Goal>(user?.goal ?? 'GENERAL_FITNESS');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(user?.experienceLevel ?? 'BEGINNER');
  const [daysPerWeek, setDaysPerWeek] = useState(3);
  const [equipment, setEquipment] = useState<string[]>(['full_gym']);
  const [injuries, setInjuries] = useState('');
  const [age, setAge] = useState(user?.age?.toString() ?? '');
  const [weightKg, setWeightKg] = useState(user?.weightKg?.toString() ?? '');
  const [heightCm, setHeightCm] = useState(user?.heightCm?.toString() ?? '');
  const [gender, setGender] = useState(user?.gender ?? '');

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ plan: GeneratedPlan; source: 'ai' | 'rule_based' } | null>(null);

  function toggleEquipment(value: string) {
    setEquipment((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const { data } = await api.post('/ai/generate-workout', {
        goal,
        experienceLevel,
        daysPerWeek,
        equipment,
        injuries: injuries || null,
        age: age ? parseInt(age, 10) : null,
        weightKg: weightKg ? parseFloat(weightKg) : null,
        heightCm: heightCm ? parseFloat(heightCm) : null,
        gender: gender || null,
        save: false,
      });
      setResult({ plan: data.plan, source: data.source });
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!result) return;
    setSaving(true);
    setError(null);
    try {
      const { data } = await api.post('/plans', {
        name: result.plan.name,
        description: result.plan.description,
        goal,
        isAiGenerated: true,
        days: result.plan.days,
      });
      navigate(`/plans/${data.plan.id}`);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400">
          <IconSparkles className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">AI workout generator</h1>
          <p className="text-ink-400">Answer a few questions and get a plan tailored to you.</p>
        </div>
      </div>

      <form onSubmit={handleGenerate} className="card space-y-6 p-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label className="label">Primary goal</label>
            <select className="input" value={goal} onChange={(e) => setGoal(e.target.value as Goal)}>
              {GOALS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Experience level</label>
            <select className="input" value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}>
              {LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Training days per week: {daysPerWeek}</label>
            <input type="range" min={1} max={7} value={daysPerWeek} onChange={(e) => setDaysPerWeek(parseInt(e.target.value, 10))} className="w-full accent-brand-500" />
          </div>
          <div>
            <label className="label">Gender (optional)</label>
            <input className="input" value={gender ?? ''} onChange={(e) => setGender(e.target.value)} placeholder="e.g. female, male, non-binary" />
          </div>
          <div>
            <label className="label">Age</label>
            <input type="number" min={10} max={120} className="input" value={age} onChange={(e) => setAge(e.target.value)} placeholder="28" />
          </div>
          <div>
            <label className="label">Weight (kg)</label>
            <input type="number" min={20} className="input" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} placeholder="72" />
          </div>
          <div>
            <label className="label">Height (cm)</label>
            <input type="number" min={100} className="input" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} placeholder="178" />
          </div>
        </div>

        <div>
          <label className="label">Available equipment</label>
          <div className="flex flex-wrap gap-2">
            {EQUIPMENT_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.value}
                onClick={() => toggleEquipment(opt.value)}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                  equipment.includes(opt.value)
                    ? 'border-brand-500 bg-brand-500/15 text-brand-300'
                    : 'border-ink-700 text-ink-400 hover:border-ink-600'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Injuries or limitations (optional)</label>
          <textarea className="input min-h-[70px]" value={injuries} onChange={(e) => setInjuries(e.target.value)} placeholder="e.g. lower back pain, sensitive knees" />
        </div>

        {error && <p className="rounded-lg bg-red-950/40 px-3 py-2 text-sm text-red-300">{error}</p>}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? <Spinner className="h-4 w-4 border-ink-950/40 border-t-ink-950" /> : 'Generate my workout plan'}
        </button>
      </form>

      {result && (
        <div className="card space-y-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-white">{result.plan.name}</h2>
              <p className="mt-1 text-ink-400">{result.plan.description}</p>
            </div>
            <span className="rounded-full bg-ink-800 px-3 py-1 text-xs font-medium text-ink-300">
              {result.source === 'ai' ? 'Built by Claude' : 'Built by rule-based engine'}
            </span>
          </div>

          <div className="space-y-5">
            {result.plan.days.map((day, i) => (
              <div key={i} className="rounded-xl border border-ink-800 p-4">
                <h3 className="mb-3 font-semibold text-white">{day.name}</h3>
                <ul className="space-y-1.5 text-sm">
                  {day.exercises.map((ex, j) => (
                    <li key={j} className="flex justify-between text-ink-300">
                      <span className="text-white">{ex.name}</span>
                      <span>{ex.sets} × {ex.reps}{ex.restSeconds ? ` · ${ex.restSeconds}s rest` : ''}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <button onClick={handleSave} disabled={saving} className="btn-primary w-full">
            {saving ? <Spinner className="h-4 w-4 border-ink-950/40 border-t-ink-950" /> : 'Save to my plans'}
          </button>
        </div>
      )}
    </div>
  );
}
