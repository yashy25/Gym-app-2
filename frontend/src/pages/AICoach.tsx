import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { generatePlan } from "../api/ai";
import { GeneratedPlan } from "../types";
import { apiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

const GOALS = ["LOSE_WEIGHT", "BUILD_MUSCLE", "IMPROVE_ENDURANCE", "GENERAL_FITNESS", "STRENGTH", "MAINTAIN"];
const LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];
const SEXES = ["MALE", "FEMALE", "OTHER", "UNSPECIFIED"];

interface CoachForm {
  goal: string;
  experienceLevel: string;
  age: number;
  sex: string;
  weightKg: number;
  heightCm: number;
  daysPerWeek: number;
  equipment: string;
  injuries: string;
  notes: string;
}

export default function AICoach() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState<CoachForm>({
    goal: user?.goal ?? "GENERAL_FITNESS",
    experienceLevel: user?.experienceLevel ?? "BEGINNER",
    age: user?.age ?? 25,
    sex: user?.sex ?? "UNSPECIFIED",
    weightKg: user?.weightKg ?? 70,
    heightCm: user?.heightCm ?? 170,
    daysPerWeek: 3,
    equipment: "Full gym (barbells, dumbbells, machines)",
    injuries: "",
    notes: "",
  });
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<GeneratedPlan | null>(null);

  function set<K extends keyof CoachForm>(key: K, value: CoachForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleGenerate(e: FormEvent) {
    e.preventDefault();
    setGenerating(true);
    setResult(null);
    try {
      const { plan } = await generatePlan(form);
      setResult(plan);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Unable to generate a plan"));
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const { planId } = await generatePlan({ ...form, saveAsPlan: true });
      toast.success("Plan saved to your library");
      if (planId) navigate(`/plans/${planId}`);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Unable to save plan"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title flex items-center gap-2">
          <Sparkles className="text-brand-600" size={22} />
          AI Coach
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Answer a few questions and get a personalized workout plan in seconds.
        </p>
      </div>

      <form onSubmit={handleGenerate} className="card grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Primary goal</label>
          <select className="input" value={form.goal} onChange={(e) => set("goal", e.target.value)}>
            {GOALS.map((g) => (
              <option key={g} value={g}>{g.replace(/_/g, " ")}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Experience level</label>
          <select className="input" value={form.experienceLevel} onChange={(e) => set("experienceLevel", e.target.value)}>
            {LEVELS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Age</label>
          <input type="number" className="input" min={10} max={100} value={form.age} onChange={(e) => set("age", Number(e.target.value))} />
        </div>
        <div>
          <label className="label">Sex</label>
          <select className="input" value={form.sex} onChange={(e) => set("sex", e.target.value)}>
            {SEXES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Weight (kg)</label>
          <input type="number" className="input" min={20} max={400} value={form.weightKg} onChange={(e) => set("weightKg", Number(e.target.value))} />
        </div>
        <div>
          <label className="label">Height (cm)</label>
          <input type="number" className="input" min={100} max={250} value={form.heightCm} onChange={(e) => set("heightCm", Number(e.target.value))} />
        </div>
        <div>
          <label className="label">Days per week</label>
          <input type="number" className="input" min={1} max={7} value={form.daysPerWeek} onChange={(e) => set("daysPerWeek", Number(e.target.value))} />
        </div>
        <div>
          <label className="label">Available equipment</label>
          <input className="input" value={form.equipment} onChange={(e) => set("equipment", e.target.value)} placeholder="Dumbbells only, full gym, bodyweight..." />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Injuries or limitations (optional)</label>
          <input className="input" value={form.injuries} onChange={(e) => set("injuries", e.target.value)} placeholder="e.g. lower back pain, knee injury" />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Anything else? (optional)</label>
          <textarea className="input" rows={2} value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Preferences, past programs, etc." />
        </div>
        <div className="sm:col-span-2">
          <button type="submit" disabled={generating} className="btn-primary w-full sm:w-auto">
            <Sparkles size={16} />
            {generating ? "Generating your plan..." : "Generate my plan"}
          </button>
        </div>
      </form>

      {result && (
        <div className="space-y-4">
          <div className="card flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="section-title">{result.name}</h2>
              <p className="mt-1 text-sm text-ink-500">{result.description}</p>
            </div>
            <button onClick={handleSave} disabled={saving} className="btn-primary shrink-0">
              {saving ? "Saving..." : "Save to my plans"}
            </button>
          </div>

          {result.days.map((day, i) => (
            <div key={i} className="card">
              <h3 className="section-title mb-3">{day.name}</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-ink-100 text-xs uppercase text-ink-400">
                      <th className="pb-2 pr-4">Exercise</th>
                      <th className="pb-2 pr-4">Muscle group</th>
                      <th className="pb-2 pr-4">Sets</th>
                      <th className="pb-2 pr-4">Reps</th>
                      <th className="pb-2">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {day.exercises.map((ex, j) => (
                      <tr key={j} className="border-b border-ink-50">
                        <td className="py-2 pr-4 font-medium text-ink-900">{ex.name}</td>
                        <td className="py-2 pr-4 text-ink-500">{ex.muscleGroup || "—"}</td>
                        <td className="py-2 pr-4 text-ink-500">{ex.sets}</td>
                        <td className="py-2 pr-4 text-ink-500">{ex.reps}</td>
                        <td className="py-2 text-ink-500">{ex.notes || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
