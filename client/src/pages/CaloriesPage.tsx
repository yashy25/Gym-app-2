import { useEffect, useState } from 'react';
import { api, apiErrorMessage } from '../api/client';
import { BurnedEntry, CalorieEntry, CalorieSummary, MealType } from '../types';
import { todayKey } from '../utils/date';
import Spinner from '../components/Spinner';
import { IconTrash, IconPlus, IconFlame } from '../components/icons';

const MEAL_TYPES: MealType[] = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'];

export default function CaloriesPage() {
  const [date, setDate] = useState(todayKey());
  const [summary, setSummary] = useState<CalorieSummary | null>(null);
  const [foodEntries, setFoodEntries] = useState<CalorieEntry[]>([]);
  const [burnedEntries, setBurnedEntries] = useState<BurnedEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [foodName, setFoodName] = useState('');
  const [mealType, setMealType] = useState<MealType>('BREAKFAST');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [addingFood, setAddingFood] = useState(false);

  const [activityType, setActivityType] = useState('');
  const [burnedCalories, setBurnedCalories] = useState('');
  const [burnedDuration, setBurnedDuration] = useState('');
  const [addingBurned, setAddingBurned] = useState(false);

  async function loadAll(d: string) {
    const [summaryRes, foodRes, burnedRes] = await Promise.all([
      api.get('/calories/summary', { params: { date: d } }),
      api.get('/calories/food', { params: { date: d } }),
      api.get('/calories/burned', { params: { date: d } }),
    ]);
    setSummary(summaryRes.data);
    setFoodEntries(foodRes.data.entries);
    setBurnedEntries(burnedRes.data.entries);
  }

  useEffect(() => {
    setLoading(true);
    loadAll(date).finally(() => setLoading(false));
  }, [date]);

  async function handleAddFood(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setAddingFood(true);
    try {
      await api.post('/calories/food', {
        date,
        mealType,
        foodName,
        calories: parseInt(calories, 10),
        proteinG: protein ? parseFloat(protein) : null,
        carbsG: carbs ? parseFloat(carbs) : null,
        fatG: fat ? parseFloat(fat) : null,
      });
      setFoodName('');
      setCalories('');
      setProtein('');
      setCarbs('');
      setFat('');
      await loadAll(date);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setAddingFood(false);
    }
  }

  async function handleAddBurned(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setAddingBurned(true);
    try {
      await api.post('/calories/burned', {
        date,
        activityType,
        calories: parseInt(burnedCalories, 10),
        durationMinutes: burnedDuration ? parseInt(burnedDuration, 10) : null,
      });
      setActivityType('');
      setBurnedCalories('');
      setBurnedDuration('');
      await loadAll(date);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setAddingBurned(false);
    }
  }

  async function deleteFood(id: string) {
    await api.delete(`/calories/food/${id}`);
    await loadAll(date);
  }

  async function deleteBurned(id: string) {
    await api.delete(`/calories/burned/${id}`);
    await loadAll(date);
  }

  const goal = summary?.goal ?? null;
  const consumed = summary?.consumed ?? 0;
  const pct = goal ? Math.min(100, Math.round((consumed / goal) * 100)) : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Calorie tracker</h1>
          <p className="mt-1 text-ink-400">Log meals and workouts to track your daily balance.</p>
        </div>
        <input type="date" className="input w-auto" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner className="h-8 w-8" /></div>
      ) : (
        <>
          <div className="card p-6">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-3xl font-bold text-white">{consumed} <span className="text-base font-normal text-ink-400">kcal consumed</span></p>
                {goal && <p className="text-sm text-ink-400">Goal: {goal} kcal &middot; {summary?.remaining} kcal remaining</p>}
              </div>
              <div className="flex gap-6 text-sm">
                <Macro label="Protein" value={summary?.protein ?? 0} />
                <Macro label="Carbs" value={summary?.carbs ?? 0} />
                <Macro label="Fat" value={summary?.fat ?? 0} />
              </div>
            </div>
            {goal && (
              <div className="h-3 w-full overflow-hidden rounded-full bg-ink-800">
                <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${pct}%` }} />
              </div>
            )}
            <div className="mt-3 flex items-center gap-2 text-sm text-ink-400">
              <IconFlame className="h-4 w-4 text-amber-400" /> {summary?.burned ?? 0} kcal burned &middot; net {summary?.net ?? 0} kcal
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card p-6">
              <h2 className="mb-4 font-semibold text-white">Food log</h2>
              <form onSubmit={handleAddFood} className="mb-5 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <input required className="input" placeholder="Food name" value={foodName} onChange={(e) => setFoodName(e.target.value)} />
                  <select className="input" value={mealType} onChange={(e) => setMealType(e.target.value as MealType)}>
                    {MEAL_TYPES.map((m) => <option key={m} value={m}>{m.charAt(0) + m.slice(1).toLowerCase()}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <input required type="number" min={0} className="input" placeholder="kcal" value={calories} onChange={(e) => setCalories(e.target.value)} />
                  <input type="number" min={0} className="input" placeholder="protein g" value={protein} onChange={(e) => setProtein(e.target.value)} />
                  <input type="number" min={0} className="input" placeholder="carbs g" value={carbs} onChange={(e) => setCarbs(e.target.value)} />
                  <input type="number" min={0} className="input" placeholder="fat g" value={fat} onChange={(e) => setFat(e.target.value)} />
                </div>
                <button type="submit" disabled={addingFood} className="btn-secondary w-full">
                  <IconPlus className="h-4 w-4" /> Add food
                </button>
              </form>
              <div className="space-y-2">
                {foodEntries.length === 0 && <p className="text-sm text-ink-500">No entries yet.</p>}
                {foodEntries.map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between rounded-lg border border-ink-800 bg-ink-900/40 px-3 py-2 text-sm">
                    <div>
                      <span className="font-medium text-white">{entry.foodName}</span>
                      <span className="ml-2 text-ink-500">{entry.mealType.charAt(0) + entry.mealType.slice(1).toLowerCase()}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-ink-300">{entry.calories} kcal</span>
                      <button onClick={() => deleteFood(entry.id)} className="text-ink-500 hover:text-red-400"><IconTrash className="h-4 w-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6">
              <h2 className="mb-4 font-semibold text-white">Calories burned</h2>
              <form onSubmit={handleAddBurned} className="mb-5 space-y-3">
                <input required className="input" placeholder="Activity (e.g. Running)" value={activityType} onChange={(e) => setActivityType(e.target.value)} />
                <div className="grid grid-cols-2 gap-2">
                  <input required type="number" min={0} className="input" placeholder="kcal burned" value={burnedCalories} onChange={(e) => setBurnedCalories(e.target.value)} />
                  <input type="number" min={0} className="input" placeholder="minutes" value={burnedDuration} onChange={(e) => setBurnedDuration(e.target.value)} />
                </div>
                <button type="submit" disabled={addingBurned} className="btn-secondary w-full">
                  <IconPlus className="h-4 w-4" /> Add activity
                </button>
              </form>
              <div className="space-y-2">
                {burnedEntries.length === 0 && <p className="text-sm text-ink-500">No entries yet.</p>}
                {burnedEntries.map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between rounded-lg border border-ink-800 bg-ink-900/40 px-3 py-2 text-sm">
                    <div>
                      <span className="font-medium text-white">{entry.activityType}</span>
                      {entry.source === 'APPLE_HEALTH' && <span className="ml-2 rounded-full bg-ink-800 px-2 py-0.5 text-xs text-ink-400">Apple Health</span>}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-ink-300">{entry.calories} kcal</span>
                      <button onClick={() => deleteBurned(entry.id)} className="text-ink-500 hover:text-red-400"><IconTrash className="h-4 w-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {error && <p className="rounded-lg bg-red-950/40 px-3 py-2 text-sm text-red-300">{error}</p>}
    </div>
  );
}

function Macro({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center">
      <p className="font-semibold text-white">{Math.round(value)}g</p>
      <p className="text-xs text-ink-500">{label}</p>
    </div>
  );
}
