import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Save, RefreshCw } from 'lucide-react';
import client from '../api/client';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input, { Label, Select, Textarea } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';

const EQUIPMENT_OPTIONS = [
  'bodyweight',
  'dumbbells',
  'barbell',
  'bench',
  'squat_rack',
  'pull_up_bar',
  'cables',
  'machines',
  'treadmill',
  'jump_rope',
];

export default function AIGenerator() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    age: user?.age || '',
    weightKg: user?.weightKg || '',
    heightCm: user?.heightCm || '',
    gender: user?.gender || 'prefer_not_to_say',
    fitnessGoal: user?.fitnessGoal || 'general_fitness',
    experienceLevel: user?.experienceLevel || 'beginner',
    activityLevel: user?.activityLevel || 'moderate',
    daysPerWeek: user?.daysPerWeek || 3,
    equipment: user?.equipment?.length ? user.equipment : ['bodyweight'],
    injuries: user?.injuries || '',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleEquipment = (value) =>
    setForm((f) => ({
      ...f,
      equipment: f.equipment.includes(value) ? f.equipment.filter((e) => e !== value) : [...f.equipment, value],
    }));

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setResult(null);
    try {
      const { data } = await client.post('/ai/generate-plan', form);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate a plan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold text-white">
          <Sparkles size={22} className="text-brand-400" /> AI Workout Generator
        </h1>
        <p className="mt-1 text-sm text-ink-400">
          Answer a few questions and we&apos;ll build a personalized plan based on your goals, stats, and equipment.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="space-y-4 p-6">
          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label htmlFor="age">Age</Label>
                <Input id="age" type="number" required value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="weightKg">Weight (kg)</Label>
                <Input id="weightKg" type="number" required value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="heightCm">Height (cm)</Label>
                <Input id="heightCm" type="number" required value={form.heightCm} onChange={(e) => setForm({ ...form, heightCm: e.target.value })} />
              </div>
            </div>

            <div>
              <Label htmlFor="gender">Gender</Label>
              <Select id="gender" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="fitnessGoal">What&apos;s your main goal?</Label>
              <Select id="fitnessGoal" value={form.fitnessGoal} onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })}>
                <option value="lose_weight">Lose weight</option>
                <option value="build_muscle">Build muscle</option>
                <option value="strength">Get stronger</option>
                <option value="improve_endurance">Improve endurance</option>
                <option value="general_fitness">General fitness</option>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="experienceLevel">Experience level</Label>
                <Select id="experienceLevel" value={form.experienceLevel} onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="activityLevel">Daily activity</Label>
                <Select id="activityLevel" value={form.activityLevel} onChange={(e) => setForm({ ...form, activityLevel: e.target.value })}>
                  <option value="sedentary">Sedentary</option>
                  <option value="light">Lightly active</option>
                  <option value="moderate">Moderately active</option>
                  <option value="active">Active</option>
                  <option value="very_active">Very active</option>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="daysPerWeek">Days per week: {form.daysPerWeek}</Label>
              <input
                id="daysPerWeek"
                type="range"
                min="1"
                max="7"
                value={form.daysPerWeek}
                onChange={(e) => setForm({ ...form, daysPerWeek: Number(e.target.value) })}
                className="w-full accent-brand-500"
              />
            </div>

            <div>
              <Label>Available equipment</Label>
              <div className="flex flex-wrap gap-2">
                {EQUIPMENT_OPTIONS.map((opt) => (
                  <button
                    type="button"
                    key={opt}
                    onClick={() => toggleEquipment(opt)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium capitalize transition ${
                      form.equipment.includes(opt)
                        ? 'border-brand-500 bg-brand-500/15 text-brand-300'
                        : 'border-ink-700 text-ink-400 hover:border-ink-600'
                    }`}
                  >
                    {opt.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="injuries">Injuries or limitations (optional)</Label>
              <Textarea
                id="injuries"
                rows={2}
                value={form.injuries}
                onChange={(e) => setForm({ ...form, injuries: e.target.value })}
                placeholder="e.g. bad left knee, avoid overhead pressing"
              />
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <RefreshCw size={16} className="animate-spin" /> Generating…
                </>
              ) : (
                <>
                  <Sparkles size={16} /> Generate my plan
                </>
              )}
            </Button>
          </form>
        </Card>

        <div className="space-y-4">
          {!result && (
            <Card className="flex h-full flex-col items-center justify-center p-10 text-center">
              <Sparkles size={32} className="mb-3 text-ink-700" />
              <p className="font-medium text-ink-300">Your AI-built plan will appear here</p>
              <p className="mt-1 text-sm text-ink-500">Fill out the form and hit generate.</p>
            </Card>
          )}

          {result && (
            <>
              {result.nutrition && (
                <Card className="p-5">
                  <h3 className="mb-3 text-sm font-semibold text-ink-200">Estimated nutrition targets</h3>
                  <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
                    <NutriStat label="BMR" value={result.nutrition.bmr} />
                    <NutriStat label="TDEE" value={result.nutrition.tdee} />
                    <NutriStat label="Target kcal" value={result.nutrition.targetCalories} highlight />
                    <NutriStat label="Protein" value={`${result.nutrition.macros.proteinG}g`} />
                  </div>
                </Card>
              )}

              <Card className="p-5">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-ink-100">{result.plan.title}</h3>
                    <p className="text-xs text-ink-500">{result.plan.description}</p>
                  </div>
                  <Button variant="accent" onClick={() => navigate('/plans/new', { state: { prefillPlan: result.plan } })}>
                    <Save size={16} /> Save plan
                  </Button>
                </div>
                <div className="max-h-[420px] space-y-4 overflow-y-auto pr-1 scrollbar-thin">
                  {result.plan.days.map((day, i) => (
                    <div key={i} className="rounded-lg border border-ink-800 p-3">
                      <p className="mb-2 text-sm font-medium text-ink-100">
                        {day.day} {day.focus && <span className="text-ink-500">— {day.focus}</span>}
                      </p>
                      <ul className="space-y-1 text-sm text-ink-400">
                        {day.exercises.map((ex, j) => (
                          <li key={j} className="flex justify-between">
                            <span>{ex.name}</span>
                            <span className="text-ink-600">
                              {ex.sets} × {ex.reps}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function NutriStat({ label, value, highlight }) {
  return (
    <div>
      <p className={`text-lg font-semibold ${highlight ? 'text-brand-400' : 'text-ink-100'}`}>{value}</p>
      <p className="text-xs text-ink-500">{label}</p>
    </div>
  );
}
