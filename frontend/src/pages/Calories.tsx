import { FormEvent, useEffect, useState } from "react";
import { createFoodEntry, deleteFoodEntry, getNutritionSummary, listFoodEntries } from "../api/nutrition";
import { FoodEntry, NutritionSummary } from "../api/types";
import { Button, Card, Input, Label, PageHeader, Select, Spinner } from "../components/ui";
import { apiErrorMessage } from "../api/client";

const MEAL_TYPES: FoodEntry["mealType"][] = ["breakfast", "lunch", "dinner", "snack"];

export default function Calories() {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [summary, setSummary] = useState<NutritionSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const iso = new Date(date + "T00:00:00Z").toISOString();
      const [e, s] = await Promise.all([listFoodEntries(iso), getNutritionSummary(iso)]);
      setEntries(e);
      setSummary(s);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  const handleDelete = async (id: string) => {
    await deleteFoodEntry(id);
    await load();
  };

  return (
    <div>
      <PageHeader
        title="Calorie Tracker"
        description="Log meals and see your calorie target based on your goals."
        actions={<Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-auto" />}
      />

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-8 w-8 text-brand-600" />
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Stat label="Consumed" value={`${summary?.consumed.calories ?? 0} kcal`} />
            <Stat label="Burned (exercise)" value={`${summary?.caloriesBurnedExercise ?? 0} kcal`} />
            <Stat label="Net calories" value={`${summary?.netCalories ?? 0} kcal`} />
            <Stat
              label="Daily target"
              value={summary?.target ? `${summary.target.goalCalories} kcal` : "Set your profile"}
              accent={summary?.target ? "brand" : "amber"}
            />
          </div>

          {summary?.target && (
            <Card className="p-5 mb-6">
              <div className="flex flex-wrap gap-6 text-sm">
                <div>
                  <p className="text-ink-400 text-xs uppercase">BMR</p>
                  <p className="font-semibold text-ink-800">{summary.target.bmr} kcal</p>
                </div>
                <div>
                  <p className="text-ink-400 text-xs uppercase">TDEE</p>
                  <p className="font-semibold text-ink-800">{summary.target.tdee} kcal</p>
                </div>
                <div>
                  <p className="text-ink-400 text-xs uppercase">Remaining today</p>
                  <p className="font-semibold text-brand-600">{summary.remaining} kcal</p>
                </div>
              </div>
            </Card>
          )}

          <div className="grid lg:grid-cols-2 gap-6">
            <AddFoodForm date={date} onAdded={load} />

            <Card className="p-6">
              <h2 className="font-semibold text-ink-900 mb-4">Today's food log</h2>
              {MEAL_TYPES.map((meal) => {
                const mealEntries = entries.filter((e) => e.mealType === meal);
                if (mealEntries.length === 0) return null;
                return (
                  <div key={meal} className="mb-4 last:mb-0">
                    <p className="text-xs font-semibold text-ink-400 uppercase tracking-wide mb-2">{meal}</p>
                    <ul className="space-y-2">
                      {mealEntries.map((entry) => (
                        <li key={entry.id} className="flex items-center justify-between text-sm border border-ink-100 rounded-lg px-3 py-2">
                          <div>
                            <p className="font-medium text-ink-800">{entry.name}</p>
                            <p className="text-xs text-ink-400">
                              {entry.calories} kcal
                              {entry.protein ? ` · P${entry.protein}g` : ""}
                              {entry.carbs ? ` · C${entry.carbs}g` : ""}
                              {entry.fat ? ` · F${entry.fat}g` : ""}
                            </p>
                          </div>
                          <button onClick={() => handleDelete(entry.id)} className="text-ink-400 hover:text-red-600 text-xs">
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
              {entries.length === 0 && <p className="text-sm text-ink-500">No meals logged for this day yet.</p>}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

function Stat({ label, value, accent = "ink" }: { label: string; value: string; accent?: "brand" | "ink" | "amber" }) {
  const accents = { brand: "text-brand-600", ink: "text-ink-800", amber: "text-amber-600" };
  return (
    <Card className="p-5">
      <p className="text-xs font-medium text-ink-400 uppercase tracking-wide">{label}</p>
      <p className={`text-xl font-bold mt-1.5 ${accents[accent]}`}>{value}</p>
    </Card>
  );
}

function AddFoodForm({ date, onAdded }: { date: string; onAdded: () => void }) {
  const [mealType, setMealType] = useState<FoodEntry["mealType"]>("breakfast");
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await createFoodEntry({
        date: new Date(date + "T00:00:00Z").toISOString(),
        mealType,
        name,
        calories: Number(calories),
        protein: protein ? Number(protein) : undefined,
        carbs: carbs ? Number(carbs) : undefined,
        fat: fat ? Number(fat) : undefined,
      });
      setName("");
      setCalories("");
      setProtein("");
      setCarbs("");
      setFat("");
      onAdded();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not add food entry"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 h-fit">
      <h2 className="font-semibold text-ink-900 mb-4">Add a meal</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="mealType">Meal</Label>
          <Select id="mealType" value={mealType} onChange={(e) => setMealType(e.target.value as FoodEntry["mealType"])}>
            {MEAL_TYPES.map((m) => (
              <option key={m} value={m}>
                {m[0].toUpperCase() + m.slice(1)}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="name">Food</Label>
          <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Grilled chicken salad" />
        </div>
        <div>
          <Label htmlFor="calories">Calories</Label>
          <Input id="calories" type="number" min={0} required value={calories} onChange={(e) => setCalories(e.target.value)} />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label htmlFor="protein">Protein (g)</Label>
            <Input id="protein" type="number" min={0} value={protein} onChange={(e) => setProtein(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="carbs">Carbs (g)</Label>
            <Input id="carbs" type="number" min={0} value={carbs} onChange={(e) => setCarbs(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="fat">Fat (g)</Label>
            <Input id="fat" type="number" min={0} value={fat} onChange={(e) => setFat(e.target.value)} />
          </div>
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Adding…" : "Add to log"}
        </Button>
      </form>
    </Card>
  );
}
