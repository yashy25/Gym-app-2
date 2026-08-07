import { FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Flame, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { addFoodEntry, fetchCalorieSummary, removeFoodEntry } from "../api/calories";
import { apiErrorMessage } from "../api/client";

const MEAL_TYPES = ["BREAKFAST", "LUNCH", "DINNER", "SNACK"];

export default function CalorieTracker() {
  const queryClient = useQueryClient();
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [form, setForm] = useState({
    mealType: "SNACK",
    name: "",
    calories: "",
    proteinG: "",
    carbsG: "",
    fatG: "",
    servingInfo: "",
  });

  const { data: summary, isLoading } = useQuery({
    queryKey: ["calories", date],
    queryFn: () => fetchCalorieSummary(date),
  });

  const addMutation = useMutation({
    mutationFn: () =>
      addFoodEntry({
        date,
        mealType: form.mealType,
        name: form.name,
        calories: Number(form.calories),
        proteinG: form.proteinG ? Number(form.proteinG) : undefined,
        carbsG: form.carbsG ? Number(form.carbsG) : undefined,
        fatG: form.fatG ? Number(form.fatG) : undefined,
        servingInfo: form.servingInfo || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calories", date] });
      setForm({ mealType: "SNACK", name: "", calories: "", proteinG: "", carbsG: "", fatG: "", servingInfo: "" });
      toast.success("Food logged");
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Unable to log food")),
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => removeFoodEntry(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["calories", date] }),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.calories) {
      toast.error("Enter a food name and calorie amount");
      return;
    }
    addMutation.mutate();
  }

  const goals = summary?.goals;
  const consumed = summary?.consumed;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Flame className="text-brand-600" size={22} />
            Calorie Tracker
          </h1>
          <p className="mt-1 text-sm text-ink-500">Log meals and stay on top of your macros.</p>
        </div>
        <input type="date" className="input w-auto" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      {!isLoading && summary && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MacroCard label="Calories" value={consumed!.calories} goal={goals!.calories} unit="kcal" />
          <MacroCard label="Protein" value={consumed!.proteinG} goal={goals!.proteinG} unit="g" />
          <MacroCard label="Carbs" value={consumed!.carbsG} goal={goals!.carbsG} unit="g" />
          <MacroCard label="Fat" value={consumed!.fatG} goal={goals!.fatG} unit="g" />
        </div>
      )}

      {summary && summary.burned > 0 && (
        <div className="card flex items-center justify-between text-sm">
          <span className="text-ink-500">Calories burned (Apple Health)</span>
          <span className="font-semibold text-ink-900">{summary.burned} kcal</span>
          <span className="text-ink-500">Net intake</span>
          <span className="font-semibold text-ink-900">{summary.net} kcal</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card grid gap-3 sm:grid-cols-6">
        <select
          className="input sm:col-span-1"
          value={form.mealType}
          onChange={(e) => setForm((f) => ({ ...f, mealType: e.target.value }))}
        >
          {MEAL_TYPES.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <input
          className="input sm:col-span-2"
          placeholder="Food name"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
        />
        <input
          className="input sm:col-span-1"
          type="number"
          placeholder="Calories"
          value={form.calories}
          onChange={(e) => setForm((f) => ({ ...f, calories: e.target.value }))}
        />
        <input
          className="input sm:col-span-1"
          type="number"
          placeholder="Protein (g)"
          value={form.proteinG}
          onChange={(e) => setForm((f) => ({ ...f, proteinG: e.target.value }))}
        />
        <button type="submit" disabled={addMutation.isPending} className="btn-primary sm:col-span-1">
          <Plus size={16} />
          Log
        </button>
        <input
          className="input sm:col-span-2"
          type="number"
          placeholder="Carbs (g)"
          value={form.carbsG}
          onChange={(e) => setForm((f) => ({ ...f, carbsG: e.target.value }))}
        />
        <input
          className="input sm:col-span-2"
          type="number"
          placeholder="Fat (g)"
          value={form.fatG}
          onChange={(e) => setForm((f) => ({ ...f, fatG: e.target.value }))}
        />
        <input
          className="input sm:col-span-2"
          placeholder="Serving info (optional)"
          value={form.servingInfo}
          onChange={(e) => setForm((f) => ({ ...f, servingInfo: e.target.value }))}
        />
      </form>

      <div className="card">
        <h2 className="section-title mb-3">Today's log</h2>
        {summary && summary.entries.length > 0 ? (
          <ul className="divide-y divide-ink-100">
            {summary.entries.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium text-ink-900">{entry.name}</p>
                  <p className="text-xs text-ink-500">
                    {entry.mealType} · {entry.calories} kcal
                    {entry.proteinG ? ` · P ${entry.proteinG}g` : ""}
                    {entry.carbsG ? ` · C ${entry.carbsG}g` : ""}
                    {entry.fatG ? ` · F ${entry.fatG}g` : ""}
                  </p>
                </div>
                <button onClick={() => removeMutation.mutate(entry.id)} className="text-ink-400 hover:text-red-600">
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-500">No food logged for this day yet.</p>
        )}
      </div>
    </div>
  );
}

function MacroCard({ label, value, goal, unit }: { label: string; value: number; goal: number; unit: string }) {
  const pct = Math.min(100, Math.round((value / Math.max(goal, 1)) * 100));
  return (
    <div className="card">
      <p className="text-xs font-medium uppercase text-ink-400">{label}</p>
      <p className="mt-1 text-xl font-bold text-ink-900">
        {Math.round(value)}
        <span className="text-sm font-medium text-ink-400"> / {goal} {unit}</span>
      </p>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
        <div className="h-full rounded-full bg-brand-600" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
