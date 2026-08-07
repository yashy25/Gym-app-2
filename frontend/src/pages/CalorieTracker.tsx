import { FormEvent, useEffect, useState } from "react";
import { FoodApi, UserApi } from "../api/endpoints";
import type { FoodEntry, MealType } from "../types";
import { StatCard } from "../components/StatCard";
import { Spinner } from "../components/LoadingScreen";

const MEAL_TYPES: MealType[] = ["BREAKFAST", "LUNCH", "DINNER", "SNACK"];
const MEAL_LABELS: Record<MealType, string> = {
  BREAKFAST: "Breakfast",
  LUNCH: "Lunch",
  DINNER: "Dinner",
  SNACK: "Snack",
};

function todayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

export default function CalorieTracker() {
  const [date, setDate] = useState(todayInputValue());
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [totals, setTotals] = useState({ calories: 0, proteinG: 0, carbsG: 0, fatG: 0 });
  const [goal, setGoal] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const [mealType, setMealType] = useState<MealType>("BREAKFAST");
  const [name, setName] = useState("");
  const [calories, setCalories] = useState<number | "">("");
  const [protein, setProtein] = useState<number | "">("");
  const [carbs, setCarbs] = useState<number | "">("");
  const [fat, setFat] = useState<number | "">("");
  const [saving, setSaving] = useState(false);

  async function refresh() {
    const [foodRes, calorieSummary] = await Promise.all([
      FoodApi.list(new Date(date).toISOString()),
      UserApi.calorieSummary(),
    ]);
    setEntries(foodRes.entries);
    setTotals(foodRes.totals);
    setGoal(calorieSummary.goal ?? null);
    setLoading(false);
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (calories === "") return;
    setSaving(true);
    try {
      await FoodApi.create({
        date: new Date(date).toISOString(),
        mealType,
        name,
        calories,
        proteinG: protein === "" ? undefined : protein,
        carbsG: carbs === "" ? undefined : carbs,
        fatG: fat === "" ? undefined : fat,
      });
      setName("");
      setCalories("");
      setProtein("");
      setCarbs("");
      setFat("");
      refresh();
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    await FoodApi.remove(id);
    refresh();
  }

  const remaining = goal !== null ? goal - totals.calories : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Calorie Tracker</h1>
          <p className="mt-1 text-slate-500">Log your meals and stay on top of your macros.</p>
        </div>
        <input type="date" className="input w-auto" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard icon="🍎" label="Calories" value={`${totals.calories}`} hint={goal ? `Goal ${goal}` : undefined} />
        <StatCard
          icon="⚖️"
          label="Remaining"
          value={remaining !== null ? `${remaining}` : "—"}
          hint={remaining === null ? "Set a goal in profile" : undefined}
        />
        <StatCard icon="🥩" label="Protein" value={`${Math.round(totals.proteinG)}g`} />
        <StatCard icon="🍞" label="Carbs / Fat" value={`${Math.round(totals.carbsG)}g / ${Math.round(totals.fatG)}g`} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="card space-y-4">
          <h2 className="font-semibold text-ink-900">Add food</h2>
          <div>
            <label className="label">Meal</label>
            <select className="input" value={mealType} onChange={(e) => setMealType(e.target.value as MealType)}>
              {MEAL_TYPES.map((m) => (
                <option key={m} value={m}>
                  {MEAL_LABELS[m]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Food name</label>
            <input required className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="label">Calories</label>
            <input
              type="number"
              required
              className="input"
              value={calories}
              onChange={(e) => setCalories(e.target.value ? Number(e.target.value) : "")}
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="label">Protein (g)</label>
              <input
                type="number"
                className="input"
                value={protein}
                onChange={(e) => setProtein(e.target.value ? Number(e.target.value) : "")}
              />
            </div>
            <div>
              <label className="label">Carbs (g)</label>
              <input
                type="number"
                className="input"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value ? Number(e.target.value) : "")}
              />
            </div>
            <div>
              <label className="label">Fat (g)</label>
              <input
                type="number"
                className="input"
                value={fat}
                onChange={(e) => setFat(e.target.value ? Number(e.target.value) : "")}
              />
            </div>
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving && <Spinner />} Add entry
          </button>
        </form>

        <div className="card lg:col-span-2">
          <h2 className="mb-4 font-semibold text-ink-900">Today's entries</h2>
          {loading ? (
            <div className="flex justify-center py-8 text-slate-400">
              <Spinner />
            </div>
          ) : entries.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No food logged for this day.</p>
          ) : (
            MEAL_TYPES.map((meal) => {
              const mealEntries = entries.filter((e) => e.mealType === meal);
              if (mealEntries.length === 0) return null;
              return (
                <div key={meal} className="mb-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {MEAL_LABELS[meal]}
                  </p>
                  <ul className="divide-y divide-slate-100">
                    {mealEntries.map((entry) => (
                      <li key={entry.id} className="flex items-center justify-between py-2">
                        <div>
                          <p className="text-sm font-medium text-ink-900">{entry.name}</p>
                          <p className="text-xs text-slate-500">
                            {entry.calories} kcal
                            {entry.proteinG ? ` · P${entry.proteinG}g` : ""}
                            {entry.carbsG ? ` · C${entry.carbsG}g` : ""}
                            {entry.fatG ? ` · F${entry.fatG}g` : ""}
                          </p>
                        </div>
                        <button onClick={() => remove(entry.id)} className="text-xs text-slate-400 hover:text-red-600">
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
