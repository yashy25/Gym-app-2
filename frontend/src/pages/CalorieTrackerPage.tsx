import { FormEvent, useEffect, useState } from "react";
import { api, apiErrorMessage } from "../api/client";
import { CalorieEntry, HealthActivity } from "../types";

interface DaySummary {
  date: string;
  entries: CalorieEntry[];
  healthActivities: HealthActivity[];
  totals: {
    consumed: number;
    burnedFromHealth: number;
    target: number | null;
    remaining: number | null;
  };
}

const MEAL_TYPES: CalorieEntry["mealType"][] = ["BREAKFAST", "LUNCH", "DINNER", "SNACK"];

export default function CalorieTrackerPage() {
  const [data, setData] = useState<DaySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [calories, setCalories] = useState<number | "">("");
  const [mealType, setMealType] = useState<CalorieEntry["mealType"]>("SNACK");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function load() {
    api
      .get("/calories")
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || calories === "") return;
    setSaving(true);
    setError(null);
    try {
      await api.post("/calories", { name, calories, mealType });
      setName("");
      setCalories("");
      load();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not add entry"));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await api.delete(`/calories/${id}`);
    load();
  }

  const target = data?.totals.target ?? null;
  const consumed = data?.totals.consumed ?? 0;
  const pct = target ? Math.min(100, Math.round((consumed / target) * 100)) : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Calorie Tracker</h1>
        <p className="text-neutral-500">Log what you eat and see how it stacks up against your daily target.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-1">
          <h2 className="mb-4 font-semibold text-neutral-900">Today's summary</h2>
          {target ? (
            <>
              <div className="mb-2 h-3 w-full overflow-hidden rounded-full bg-neutral-100">
                <div
                  className={`h-full rounded-full ${pct > 100 ? "bg-red-500" : "bg-brand-600"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="text-sm text-neutral-500">
                {consumed} / {target} kcal consumed
              </p>
            </>
          ) : (
            <p className="text-sm text-neutral-500">
              Set your age, weight, height, activity level and goal in your{" "}
              <a href="/profile" className="font-medium text-brand-700">
                profile
              </a>{" "}
              to get a personalized calorie target.
            </p>
          )}
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg bg-neutral-50 p-3">
              <p className="text-neutral-500">Consumed</p>
              <p className="text-lg font-semibold text-neutral-900">{consumed}</p>
            </div>
            <div className="rounded-lg bg-neutral-50 p-3">
              <p className="text-neutral-500">Burned (activity)</p>
              <p className="text-lg font-semibold text-neutral-900">{data?.totals.burnedFromHealth ?? 0}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleAdd} className="card space-y-4 p-6 lg:col-span-2">
          <h2 className="font-semibold text-neutral-900">Add a food entry</h2>
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="label">Food</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Grilled chicken bowl" />
            </div>
            <div>
              <label className="label">Calories</label>
              <input
                type="number"
                className="input"
                value={calories}
                onChange={(e) => setCalories(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="550"
              />
            </div>
            <div>
              <label className="label">Meal</label>
              <select className="input" value={mealType} onChange={(e) => setMealType(e.target.value as CalorieEntry["mealType"])}>
                {MEAL_TYPES.map((m) => (
                  <option key={m} value={m}>
                    {m.charAt(0) + m.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? "Adding…" : "Add entry"}
          </button>
        </form>
      </div>

      <div>
        <h2 className="mb-3 font-semibold text-neutral-900">Today's entries</h2>
        {loading ? (
          <p className="text-neutral-500">Loading…</p>
        ) : data?.entries.length ? (
          <div className="card divide-y divide-neutral-100">
            {data.entries.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium text-neutral-900">{entry.name}</p>
                  <p className="text-xs uppercase text-neutral-400">{entry.mealType}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-neutral-900">{entry.calories} kcal</span>
                  <button onClick={() => handleDelete(entry.id)} className="text-sm text-neutral-400 hover:text-red-600">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card p-8 text-center text-sm text-neutral-500">No entries logged today.</div>
        )}
      </div>
    </div>
  );
}
