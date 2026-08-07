import { useEffect, useState } from 'react';
import { Plus, Trash2, Flame, Beef } from 'lucide-react';
import client from '../api/client';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input, { Label, Select } from '../components/ui/Input';

const MEALS = ['breakfast', 'lunch', 'dinner', 'snack'];

export default function CalorieTracker() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [entries, setEntries] = useState([]);
  const [totals, setTotals] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [form, setForm] = useState({ mealType: 'breakfast', foodName: '', quantity: '1 serving', calories: '', proteinG: '', carbsG: '', fatsG: '' });
  const [saving, setSaving] = useState(false);

  const load = () => client.get('/calories', { params: { date } }).then(({ data }) => {
    setEntries(data.entries);
    setTotals(data.totals);
  });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  const handleFoodNameChange = async (value) => {
    setForm((f) => ({ ...f, foodName: value }));
    if (value.length < 2) return setSuggestions([]);
    const { data } = await client.get('/calories/food-search', { params: { q: value } });
    setSuggestions(data.results);
  };

  const pickSuggestion = (food) => {
    setForm((f) => ({ ...f, foodName: food.name, calories: food.calories, proteinG: food.proteinG, carbsG: food.carbsG, fatsG: food.fatsG }));
    setSuggestions([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await client.post('/calories', { ...form, date, calories: Number(form.calories) || 0, proteinG: Number(form.proteinG) || 0, carbsG: Number(form.carbsG) || 0, fatsG: Number(form.fatsG) || 0 });
      setForm({ mealType: 'breakfast', foodName: '', quantity: '1 serving', calories: '', proteinG: '', carbsG: '', fatsG: '' });
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    await client.delete(`/calories/${id}`);
    load();
  };

  const progress = totals ? Math.min(100, Math.round((totals.caloriesConsumed / totals.dailyGoal) * 100)) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Calorie Tracker</h1>
          <p className="mt-1 text-sm text-ink-400">Log meals and keep an eye on your daily targets.</p>
        </div>
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-auto" />
      </div>

      {totals && (
        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-ink-300">
              {totals.caloriesConsumed} / {totals.dailyGoal} kcal consumed
            </span>
            <span className="text-energy-400">{totals.caloriesBurned} kcal burned</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-ink-800">
            <div
              className={`h-full rounded-full transition-all ${progress > 100 ? 'bg-red-500' : 'bg-brand-500'}`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            <MacroStat label="Protein" value={`${Math.round(totals.proteinG)}g`} />
            <MacroStat label="Carbs" value={`${Math.round(totals.carbsG)}g`} />
            <MacroStat label="Fats" value={`${Math.round(totals.fatsG)}g`} />
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-1">
          <h2 className="mb-4 text-sm font-semibold text-ink-200">Add food</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <Label htmlFor="mealType">Meal</Label>
              <Select id="mealType" value={form.mealType} onChange={(e) => setForm({ ...form, mealType: e.target.value })}>
                {MEALS.map((m) => (
                  <option key={m} value={m} className="capitalize">
                    {m}
                  </option>
                ))}
              </Select>
            </div>
            <div className="relative">
              <Label htmlFor="foodName">Food</Label>
              <Input
                id="foodName"
                value={form.foodName}
                onChange={(e) => handleFoodNameChange(e.target.value)}
                placeholder="Start typing…"
                autoComplete="off"
                required
              />
              {suggestions.length > 0 && (
                <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-ink-700 bg-ink-900 shadow-xl">
                  {suggestions.map((s) => (
                    <button
                      type="button"
                      key={s.name}
                      onClick={() => pickSuggestion(s)}
                      className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-ink-800"
                    >
                      <span>{s.name}</span>
                      <span className="text-xs text-ink-500">{s.calories} kcal</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div>
              <Label htmlFor="quantity">Quantity</Label>
              <Input id="quantity" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            </div>
            <div className="grid grid-cols-4 gap-2">
              <div className="col-span-1">
                <Label htmlFor="calories">Kcal</Label>
                <Input id="calories" type="number" required value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} />
              </div>
              <div className="col-span-1">
                <Label htmlFor="proteinG">P</Label>
                <Input id="proteinG" type="number" value={form.proteinG} onChange={(e) => setForm({ ...form, proteinG: e.target.value })} />
              </div>
              <div className="col-span-1">
                <Label htmlFor="carbsG">C</Label>
                <Input id="carbsG" type="number" value={form.carbsG} onChange={(e) => setForm({ ...form, carbsG: e.target.value })} />
              </div>
              <div className="col-span-1">
                <Label htmlFor="fatsG">F</Label>
                <Input id="fatsG" type="number" value={form.fatsG} onChange={(e) => setForm({ ...form, fatsG: e.target.value })} />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={saving}>
              <Plus size={16} /> {saving ? 'Adding…' : 'Add entry'}
            </Button>
          </form>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-4 text-sm font-semibold text-ink-200">Today&apos;s log</h2>
          {entries.length === 0 ? (
            <p className="text-sm text-ink-500">No entries yet for this day.</p>
          ) : (
            <div className="space-y-4">
              {MEALS.map((meal) => {
                const mealEntries = entries.filter((e) => e.mealType === meal);
                if (mealEntries.length === 0) return null;
                return (
                  <div key={meal}>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">{meal}</p>
                    <div className="space-y-2">
                      {mealEntries.map((entry) => (
                        <div key={entry._id} className="flex items-center justify-between rounded-lg border border-ink-800 p-3">
                          <div className="flex items-center gap-3">
                            <Beef size={16} className="text-ink-600" />
                            <div>
                              <p className="text-sm font-medium text-ink-100">{entry.foodName}</p>
                              <p className="text-xs text-ink-500">
                                {entry.quantity} · P{entry.proteinG}g C{entry.carbsG}g F{entry.fatsG}g
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="flex items-center gap-1 text-xs text-energy-400">
                              <Flame size={12} /> {entry.calories} kcal
                            </span>
                            <button onClick={() => handleDelete(entry._id)} className="text-ink-600 hover:text-red-400">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function MacroStat({ label, value }) {
  return (
    <div className="rounded-lg bg-ink-800/50 py-2">
      <p className="font-semibold text-ink-100">{value}</p>
      <p className="text-xs text-ink-500">{label}</p>
    </div>
  );
}
