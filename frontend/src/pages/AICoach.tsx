import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { generateAiPlan, GeneratedPlanPreview, Questionnaire } from "../api/ai";
import { Badge, Button, Card, Input, Label, PageHeader, Select, Spinner, Textarea } from "../components/ui";
import { apiErrorMessage } from "../api/client";
import { WorkoutPlan } from "../api/types";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function AICoach() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState<Questionnaire>({
    goal: (user?.goal as Questionnaire["goal"]) ?? "build_muscle",
    age: user?.age ?? 28,
    sex: (user?.sex as Questionnaire["sex"]) ?? "male",
    weightKg: user?.weightKg ?? 75,
    heightCm: user?.heightCm ?? 175,
    experienceLevel: (user?.experienceLevel as Questionnaire["experienceLevel"]) ?? "beginner",
    activityLevel: (user?.activityLevel as Questionnaire["activityLevel"]) ?? "moderate",
    equipment: (user?.equipment as Questionnaire["equipment"]) ?? "full_gym",
    daysPerWeek: user?.daysPerWeek ?? 3,
    injuriesOrNotes: "",
  });

  const [preview, setPreview] = useState<GeneratedPlanPreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof Questionnaire>(key: K) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const raw = e.target.value;
    const numeric = ["age", "weightKg", "heightCm", "daysPerWeek"].includes(key as string);
    setForm((f) => ({ ...f, [key]: numeric ? Number(raw) : raw }));
  };

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setPreview(null);
    try {
      const result = await generateAiPlan({ ...form, save: false });
      setPreview(result.plan as GeneratedPlanPreview);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not generate a plan"));
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const result = await generateAiPlan({ ...form, save: true });
      const plan = result.plan as WorkoutPlan;
      navigate(`/app/plans/${plan.id}`);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not save this plan"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="AI Coach" description="Answer a few questions and get a personalized training plan." />

      <div className="grid lg:grid-cols-5 gap-6">
        <Card className="p-6 lg:col-span-2 h-fit">
          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <Label htmlFor="goal">Goal</Label>
              <Select id="goal" value={form.goal} onChange={set("goal")}>
                <option value="lose_weight">Lose weight</option>
                <option value="build_muscle">Build muscle</option>
                <option value="strength">Get stronger</option>
                <option value="endurance">Improve endurance</option>
                <option value="general_fitness">General fitness</option>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="age">Age</Label>
                <Input id="age" type="number" min={10} max={100} value={form.age} onChange={set("age")} />
              </div>
              <div>
                <Label htmlFor="sex">Sex</Label>
                <Select id="sex" value={form.sex} onChange={set("sex")}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="weightKg">Weight (kg)</Label>
                <Input id="weightKg" type="number" min={20} max={400} value={form.weightKg} onChange={set("weightKg")} />
              </div>
              <div>
                <Label htmlFor="heightCm">Height (cm)</Label>
                <Input id="heightCm" type="number" min={100} max={260} value={form.heightCm} onChange={set("heightCm")} />
              </div>
            </div>

            <div>
              <Label htmlFor="experienceLevel">Experience level</Label>
              <Select id="experienceLevel" value={form.experienceLevel} onChange={set("experienceLevel")}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="activityLevel">Daily activity level</Label>
              <Select id="activityLevel" value={form.activityLevel} onChange={set("activityLevel")}>
                <option value="sedentary">Sedentary</option>
                <option value="light">Lightly active</option>
                <option value="moderate">Moderately active</option>
                <option value="active">Active</option>
                <option value="very_active">Very active</option>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="equipment">Equipment</Label>
                <Select id="equipment" value={form.equipment} onChange={set("equipment")}>
                  <option value="full_gym">Full gym</option>
                  <option value="home_basic">Home basics</option>
                  <option value="bodyweight_only">Bodyweight only</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="daysPerWeek">Days / week</Label>
                <Select id="daysPerWeek" value={form.daysPerWeek} onChange={set("daysPerWeek")}>
                  {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="injuriesOrNotes">Injuries or notes (optional)</Label>
              <Textarea
                id="injuriesOrNotes"
                rows={2}
                placeholder="e.g. bad left knee, avoid overhead pressing"
                value={form.injuriesOrNotes}
                onChange={set("injuriesOrNotes")}
              />
            </div>

            {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? "Building your plan…" : "Generate plan"}
            </Button>
          </form>
        </Card>

        <div className="lg:col-span-3">
          {loading && (
            <Card className="p-10 flex flex-col items-center justify-center text-center">
              <Spinner className="h-8 w-8 text-brand-600 mb-3" />
              <p className="text-sm text-ink-500">Your coach is designing a plan…</p>
            </Card>
          )}

          {!loading && !preview && (
            <Card className="p-10 flex flex-col items-center justify-center text-center text-ink-400">
              <p>Fill out the questionnaire and generate a plan to preview it here.</p>
            </Card>
          )}

          {!loading && preview && (
            <Card className="p-6">
              <div className="flex items-start justify-between gap-3 mb-1">
                <h2 className="text-lg font-bold text-ink-900">{preview.title}</h2>
                <Badge tone={preview.source === "anthropic" ? "brand" : "ink"}>
                  {preview.source === "anthropic" ? "LLM generated" : "Rule-based"}
                </Badge>
              </div>
              <p className="text-sm text-ink-500 mb-4">{preview.description}</p>
              {preview.aiNotes && (
                <p className="text-xs bg-brand-50 text-brand-700 rounded-lg px-3 py-2 mb-4">{preview.aiNotes}</p>
              )}

              <div className="space-y-4">
                {preview.days.map((day, i) => (
                  <div key={i} className="border border-ink-100 rounded-xl p-4">
                    <p className="text-sm font-semibold text-ink-900 mb-2">
                      {DAY_NAMES[day.dayOfWeek]} · {day.label}
                    </p>
                    <ul className="text-sm text-ink-600 space-y-1">
                      {day.exercises.map((ex, j) => (
                        <li key={j} className="flex justify-between">
                          <span>{ex.name}</span>
                          <span className="text-ink-400">
                            {ex.sets} × {ex.reps}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <Button className="mt-5 w-full" size="lg" onClick={handleSave} disabled={saving}>
                {saving ? "Saving…" : "Save to my plans"}
              </Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
