import { useEffect, useState } from "react";
import * as nutritionApi from "../api/nutrition";
import { NutritionEntry, MealType } from "../types";

const mealTypes: { value: MealType; label: string }[] = [
  { value: "BREAKFAST", label: "Breakfast" },
  { value: "LUNCH", label: "Lunch" },
  { value: "DINNER", label: "Dinner" },
  { value: "SNACK", label: "Snack" },
];

export function CalorieTracker() {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [entries, setEntries] = useState<NutritionEntry[]>([]);
  const [totals, setTotals] = useState({ calories: 0, proteinG: 0, carbsG: 0, fatG: 0 });
  const [goal, setGoal] = useState<{ dailyCalorieGoal: number | null; message?: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [results, setResults] = useState<nutritionApi.FoodDbEntry[]>([]);
  const [mealType, setMealType] = useState<MealType>("SNACK");
  const [name, setName] = useState("");
  const [calories, setCalories] = useState<number | "">("");
  const [protein, setProtein] = useState<number | "">("");
  const [carbs, setCarbs] = useState<number | "">("");
  const [fat, setFat] = useState<number | "">("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [d, g] = await Promise.all([nutritionApi.listEntries(date), nutritionApi.getCalorieGoal()]);
    setEntries(d.entries);
    setTotals(d.totals);
    setGoal(g);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  useEffect(() => {
    if (!search) {
      setResults([]);
      return;
    }
    const timeout = setTimeout(() => nutritionApi.searchFoods(search).then(setResults), 200);
    return () => clearTimeout(timeout);
  }, [search]);

  const handlePickFood = (food: nutritionApi.FoodDbEntry) => {
    setName(food.name);
    setCalories(food.calories);
    setProtein(food.proteinG);
    setCarbs(food.carbsG);
    setFat(food.fatG);
    setSearch("");
    setResults([]);
  };

  const handleAdd = async () => {
    if (!name.trim() || calories === "") return;
    setSaving(true);
    try {
      await nutritionApi.createEntry({
        date,
        mealType,
        name,
        calories: Number(calories),
        proteinG: protein === "" ? undefined : Number(protein),
        carbsG: carbs === "" ? undefined : Number(carbs),
        fatG: fat === "" ? undefined : Number(fat),
      });
      setName("");
      setCalories("");
      setProtein("");
      setCarbs("");
      setFat("");
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await nutritionApi.deleteEntry(id);
    await load();
  };

  const pct = goal?.dailyCalorieGoal ? Math.min(100, Math.round((totals.calories / goal.dailyCalorieGoal) * 100)) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Calorie Tracker</h1>
          <p className="text-slate-500">Log meals and stay on top of your daily goal.</p>
        </div>
        <input type="date" className="input w-auto" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-5">
          <p className="text-sm font-medium text-slate-500">Calories</p>
          <p className="mt-1 text-2xl font-bold text-orange-600">
            {totals.calories}
            {goal?.dailyCalorieGoal ? <span className="text-base font-medium text-slate-400"> / {goal.dailyCalorieGoal}</span> : null}
          </p>
          {pct !== null && (
            <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100">
              <div className="h-1.5 rounded-full bg-orange-500" style={{ width: `${pct}%` }} />
            </div>
          )}
        </div>
        <MacroCard label="Protein" value={totals.proteinG} color="text-brand-600" />
        <MacroCard label="Carbs" value={totals.carbsG} color="text-accent-600" />
        <MacroCard label="Fat" value={totals.fatG} color="text-purple-600" />
      </div>

      {goal?.message && <div className="rounded-lg bg-brand-50 px-4 py-3 text-sm text-brand-700">{goal.message}</div>}

      <div className="card space-y-4 p-6">
        <h2 className="text-lg font-semibold">Add food</h2>
        <div className="relative">
          <label className="label">Search our food database</label>
          <input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="e.g. chicken breast" />
          {results.length > 0 && (
            <div className="absolute z-10 mt-1 w-full rounded-lg border border-slate-200 bg-white shadow-lg">
              {results.map((f) => (
                <button key={f.name} onClick={() => handlePickFood(f)} className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50">
                  {f.name} <span className="text-xs text-slate-400">({f.servingLabel} · {f.calories} kcal)</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <label className="label">Food name</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="label">Meal</label>
            <select className="input" value={mealType} onChange={(e) => setMealType(e.target.value as MealType)}>
              {mealTypes.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Calories</label>
            <input type="number" min={0} className="input" value={calories} onChange={(e) => setCalories(e.target.value ? Number(e.target.value) : "")} />
          </div>
          <div>
            <label className="label">Protein (g)</label>
            <input type="number" min={0} className="input" value={protein} onChange={(e) => setProtein(e.target.value ? Number(e.target.value) : "")} />
          </div>
          <div>
            <label className="label">Carbs / Fat (g)</label>
            <div className="flex gap-2">
              <input type="number" min={0} className="input" value={carbs} onChange={(e) => setCarbs(e.target.value ? Number(e.target.value) : "")} placeholder="Carbs" />
              <input type="number" min={0} className="input" value={fat} onChange={(e) => setFat(e.target.value ? Number(e.target.value) : "")} placeholder="Fat" />
            </div>
          </div>
        </div>
        <button className="btn-primary" onClick={handleAdd} disabled={saving}>
          {saving ? "Adding…" : "Add entry"}
        </button>
      </div>

      <div className="card p-6">
        <h2 className="mb-4 text-lg font-semibold">Today's log</h2>
        {loading ? (
          <p className="text-slate-500">Loading…</p>
        ) : entries.length === 0 ? (
          <p className="text-sm text-slate-400">Nothing logged yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {entries.map((e) => (
              <li key={e.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-800">{e.name}</p>
                  <p className="text-xs text-slate-400">
                    {mealTypes.find((m) => m.value === e.mealType)?.label} · {e.calories} kcal
                    {e.proteinG ? ` · P${e.proteinG}g` : ""}
                    {e.carbsG ? ` · C${e.carbsG}g` : ""}
                    {e.fatG ? ` · F${e.fatG}g` : ""}
                  </p>
                </div>
                <button className="text-slate-400 hover:text-red-600" onClick={() => handleDelete(e.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function MacroCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="card p-5">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${color}`}>{Math.round(value)}g</p>
    </div>
  );
}
