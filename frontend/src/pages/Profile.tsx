import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { updateProfile } from "../api/auth";
import { apiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

const GOALS = ["LOSE_WEIGHT", "BUILD_MUSCLE", "IMPROVE_ENDURANCE", "GENERAL_FITNESS", "STRENGTH", "MAINTAIN"];
const LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];
const SEXES = ["MALE", "FEMALE", "OTHER", "UNSPECIFIED"];

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name ?? "",
    age: user?.age ?? "",
    sex: user?.sex ?? "UNSPECIFIED",
    weightKg: user?.weightKg ?? "",
    heightCm: user?.heightCm ?? "",
    goal: user?.goal ?? "",
    experienceLevel: user?.experienceLevel ?? "",
    dailyCalorieGoal: user?.dailyCalorieGoal ?? 2200,
    proteinGoalG: user?.proteinGoalG ?? 150,
    carbsGoalG: user?.carbsGoalG ?? 220,
    fatGoalG: user?.fatGoalG ?? 70,
  });
  const [saving, setSaving] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateProfile({
        name: form.name,
        age: form.age ? Number(form.age) : undefined,
        sex: form.sex as any,
        weightKg: form.weightKg ? Number(form.weightKg) : undefined,
        heightCm: form.heightCm ? Number(form.heightCm) : undefined,
        goal: (form.goal || undefined) as any,
        experienceLevel: (form.experienceLevel || undefined) as any,
        dailyCalorieGoal: Number(form.dailyCalorieGoal),
        proteinGoalG: Number(form.proteinGoalG),
        carbsGoalG: Number(form.carbsGoalG),
        fatGoalG: Number(form.fatGoalG),
      });
      setUser(updated);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Unable to update profile"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="page-title">Profile &amp; Goals</h1>
        <p className="mt-1 text-sm text-ink-500">
          Keep this up to date — it powers your AI-generated plans and calorie targets.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">Name</label>
          <input className="input" value={form.name} onChange={(e) => set("name", e.target.value)} />
        </div>
        <div>
          <label className="label">Age</label>
          <input type="number" className="input" value={form.age} onChange={(e) => set("age", e.target.value as any)} />
        </div>
        <div>
          <label className="label">Sex</label>
          <select className="input" value={form.sex ?? "UNSPECIFIED"} onChange={(e) => set("sex", e.target.value as any)}>
            {SEXES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Weight (kg)</label>
          <input type="number" className="input" value={form.weightKg} onChange={(e) => set("weightKg", e.target.value as any)} />
        </div>
        <div>
          <label className="label">Height (cm)</label>
          <input type="number" className="input" value={form.heightCm} onChange={(e) => set("heightCm", e.target.value as any)} />
        </div>
        <div>
          <label className="label">Primary goal</label>
          <select className="input" value={form.goal ?? ""} onChange={(e) => set("goal", e.target.value as any)}>
            <option value="">Not set</option>
            {GOALS.map((g) => (
              <option key={g} value={g}>{g.replace(/_/g, " ")}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Experience level</label>
          <select className="input" value={form.experienceLevel ?? ""} onChange={(e) => set("experienceLevel", e.target.value as any)}>
            <option value="">Not set</option>
            {LEVELS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2 mt-2 border-t border-ink-100 pt-4">
          <h2 className="section-title mb-3">Daily nutrition goals</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className="label">Calories</label>
              <input type="number" className="input" value={form.dailyCalorieGoal} onChange={(e) => set("dailyCalorieGoal", Number(e.target.value))} />
            </div>
            <div>
              <label className="label">Protein (g)</label>
              <input type="number" className="input" value={form.proteinGoalG} onChange={(e) => set("proteinGoalG", Number(e.target.value))} />
            </div>
            <div>
              <label className="label">Carbs (g)</label>
              <input type="number" className="input" value={form.carbsGoalG} onChange={(e) => set("carbsGoalG", Number(e.target.value))} />
            </div>
            <div>
              <label className="label">Fat (g)</label>
              <input type="number" className="input" value={form.fatGoalG} onChange={(e) => set("fatGoalG", Number(e.target.value))} />
            </div>
          </div>
        </div>

        <div className="sm:col-span-2">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
