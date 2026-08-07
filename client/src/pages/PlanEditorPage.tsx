import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, apiErrorMessage } from '../api/client';
import { Goal, WorkoutDay } from '../types';
import Spinner from '../components/Spinner';
import { IconPlus, IconTrash } from '../components/icons';

const GOAL_OPTIONS: { value: Goal; label: string }[] = [
  { value: 'BUILD_MUSCLE', label: 'Build Muscle' },
  { value: 'LOSE_WEIGHT', label: 'Lose Weight' },
  { value: 'ENDURANCE', label: 'Endurance' },
  { value: 'MAINTAIN', label: 'Maintain' },
  { value: 'GENERAL_FITNESS', label: 'General Fitness' },
];

function emptyExercise() {
  return { name: '', sets: 3, reps: '10', restSeconds: 60 as number | null, notes: null as string | null };
}

function emptyDay(n: number): WorkoutDay {
  return { name: `Day ${n}`, exercises: [emptyExercise()] };
}

export default function PlanEditorPage() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [goal, setGoal] = useState<Goal>('GENERAL_FITNESS');
  const [days, setDays] = useState<WorkoutDay[]>([emptyDay(1)]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/plans/${id}`).then(({ data }) => {
      const plan = data.plan;
      setName(plan.name);
      setDescription(plan.description ?? '');
      setGoal(plan.goal ?? 'GENERAL_FITNESS');
      setDays(
        plan.days.map((d: WorkoutDay) => ({
          name: d.name,
          exercises: d.exercises.map((e) => ({ ...e, restSeconds: e.restSeconds ?? null, notes: e.notes ?? null })),
        })),
      );
      setLoading(false);
    });
  }, [id, isEdit]);

  function updateDay(dayIdx: number, patch: Partial<WorkoutDay>) {
    setDays((prev) => prev.map((d, i) => (i === dayIdx ? { ...d, ...patch } : d)));
  }

  function updateExercise(dayIdx: number, exIdx: number, patch: Partial<WorkoutDay['exercises'][number]>) {
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIdx ? { ...d, exercises: d.exercises.map((e, j) => (j === exIdx ? { ...e, ...patch } : e)) } : d,
      ),
    );
  }

  function addDay() {
    setDays((prev) => [...prev, emptyDay(prev.length + 1)]);
  }

  function removeDay(dayIdx: number) {
    setDays((prev) => prev.filter((_, i) => i !== dayIdx));
  }

  function addExercise(dayIdx: number) {
    setDays((prev) => prev.map((d, i) => (i === dayIdx ? { ...d, exercises: [...d.exercises, emptyExercise()] } : d)));
  }

  function removeExercise(dayIdx: number, exIdx: number) {
    setDays((prev) =>
      prev.map((d, i) => (i === dayIdx ? { ...d, exercises: d.exercises.filter((_, j) => j !== exIdx) } : d)),
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = { name, description: description || null, goal, days };
      if (isEdit) {
        await api.put(`/plans/${id}`, payload);
        navigate(`/plans/${id}`);
      } else {
        const { data } = await api.post('/plans', payload);
        navigate(`/plans/${data.plan.id}`);
      }
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="flex justify-center py-24"><Spinner className="h-8 w-8" /></div>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">{isEdit ? 'Edit plan' : 'Create a workout plan'}</h1>
        <p className="mt-1 text-ink-400">Build out your training days and exercises.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card space-y-4 p-6">
          <div>
            <label className="label" htmlFor="plan-name">Plan name</label>
            <input id="plan-name" required className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Push Pull Legs" />
          </div>
          <div>
            <label className="label" htmlFor="plan-desc">Description (optional)</label>
            <textarea id="plan-desc" className="input min-h-[80px]" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What's this plan for?" />
          </div>
          <div>
            <label className="label" htmlFor="plan-goal">Primary goal</label>
            <select id="plan-goal" className="input" value={goal} onChange={(e) => setGoal(e.target.value as Goal)}>
              {GOAL_OPTIONS.map((g) => (
                <option key={g.value} value={g.value}>{g.label}</option>
              ))}
            </select>
          </div>
        </div>

        {days.map((day, dayIdx) => (
          <div key={dayIdx} className="card space-y-4 p-6">
            <div className="flex items-center gap-3">
              <input
                className="input flex-1 font-semibold"
                value={day.name}
                onChange={(e) => updateDay(dayIdx, { name: e.target.value })}
                placeholder={`Day ${dayIdx + 1} name`}
              />
              {days.length > 1 && (
                <button type="button" onClick={() => removeDay(dayIdx)} className="btn-danger">
                  <IconTrash className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="space-y-3">
              {day.exercises.map((ex, exIdx) => (
                <div key={exIdx} className="grid grid-cols-12 items-center gap-2 rounded-xl border border-ink-800 bg-ink-900/40 p-3">
                  <input
                    className="input col-span-12 sm:col-span-5"
                    placeholder="Exercise name"
                    required
                    value={ex.name}
                    onChange={(e) => updateExercise(dayIdx, exIdx, { name: e.target.value })}
                  />
                  <input
                    type="number"
                    min={1}
                    className="input col-span-4 sm:col-span-2"
                    placeholder="Sets"
                    required
                    value={ex.sets}
                    onChange={(e) => updateExercise(dayIdx, exIdx, { sets: parseInt(e.target.value, 10) || 1 })}
                  />
                  <input
                    className="input col-span-4 sm:col-span-2"
                    placeholder="Reps"
                    required
                    value={ex.reps}
                    onChange={(e) => updateExercise(dayIdx, exIdx, { reps: e.target.value })}
                  />
                  <input
                    type="number"
                    min={0}
                    className="input col-span-4 sm:col-span-2"
                    placeholder="Rest (s)"
                    value={ex.restSeconds ?? ''}
                    onChange={(e) => updateExercise(dayIdx, exIdx, { restSeconds: e.target.value ? parseInt(e.target.value, 10) : null })}
                  />
                  <button type="button" onClick={() => removeExercise(dayIdx, exIdx)} className="btn-danger col-span-12 sm:col-span-1">
                    <IconTrash className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <button type="button" onClick={() => addExercise(dayIdx)} className="btn-secondary text-sm">
              <IconPlus className="h-4 w-4" /> Add exercise
            </button>
          </div>
        ))}

        <button type="button" onClick={addDay} className="btn-secondary w-full">
          <IconPlus className="h-4 w-4" /> Add training day
        </button>

        {error && <p className="rounded-lg bg-red-950/40 px-3 py-2 text-sm text-red-300">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn-primary flex-1">
            {saving ? <Spinner className="h-4 w-4 border-ink-950/40 border-t-ink-950" /> : isEdit ? 'Save changes' : 'Create plan'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
}
