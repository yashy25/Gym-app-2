import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, apiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Group } from "../types";

interface AiPlanPreview {
  planName: string;
  summary: string;
  days: { name: string; exercises: { name: string; sets: number; reps: string; restSeconds: number; notes?: string }[] }[];
}

const GOALS = [
  { value: "LOSE_FAT", label: "Lose fat" },
  { value: "BUILD_MUSCLE", label: "Build muscle" },
  { value: "MAINTAIN", label: "Maintain" },
  { value: "IMPROVE_ENDURANCE", label: "Improve endurance" },
  { value: "GENERAL_HEALTH", label: "General health" },
];

const EXPERIENCE = ["Beginner", "Intermediate", "Advanced"];
const ACTIVITY = [
  { value: "SEDENTARY", label: "Sedentary" },
  { value: "LIGHTLY_ACTIVE", label: "Lightly active" },
  { value: "MODERATELY_ACTIVE", label: "Moderately active" },
  { value: "VERY_ACTIVE", label: "Very active" },
  { value: "EXTREMELY_ACTIVE", label: "Extremely active" },
];
const EQUIPMENT = ["Full gym", "Dumbbells only", "Home gym (barbell + rack)", "Bodyweight only", "Resistance bands"];

export default function AiGeneratorPage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [groups, setGroups] = useState<Group[]>([]);

  const [age, setAge] = useState(user?.age ?? 28);
  const [weightKg, setWeightKg] = useState(user?.weightKg ?? 75);
  const [heightCm, setHeightCm] = useState(user?.heightCm ?? 175);
  const [fitnessGoal, setFitnessGoal] = useState(user?.fitnessGoal ?? "BUILD_MUSCLE");
  const [experienceLevel, setExperienceLevel] = useState("Beginner");
  const [activityLevel, setActivityLevel] = useState(user?.activityLevel ?? "MODERATELY_ACTIVE");
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [equipmentAccess, setEquipmentAccess] = useState("Full gym");
  const [injuriesOrLimitations, setInjuriesOrLimitations] = useState("");
  const [groupId, setGroupId] = useState("");

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<AiPlanPreview | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/groups").then((res) => setGroups(res.data.groups));
  }, []);

  async function handleGenerate() {
    setError(null);
    setGenerating(true);
    setPreview(null);
    try {
      // Persist profile basics so future generations/calorie calc reuse them.
      await api.patch("/users/me", { age, weightKg, heightCm, fitnessGoal, activityLevel });
      await refreshUser();

      const { data } = await api.post("/workout-plans/ai-generate", {
        fitnessGoal: GOALS.find((g) => g.value === fitnessGoal)?.label ?? fitnessGoal,
        experienceLevel,
        activityLevel: ACTIVITY.find((a) => a.value === activityLevel)?.label ?? activityLevel,
        daysPerWeek,
        equipmentAccess,
        injuriesOrLimitations: injuriesOrLimitations || undefined,
      });
      setPreview(data.plan);
      setStep(4);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not generate a workout plan"));
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const { data } = await api.post("/workout-plans/ai-generate", {
        fitnessGoal: GOALS.find((g) => g.value === fitnessGoal)?.label ?? fitnessGoal,
        experienceLevel,
        activityLevel: ACTIVITY.find((a) => a.value === activityLevel)?.label ?? activityLevel,
        daysPerWeek,
        equipmentAccess,
        injuriesOrLimitations: injuriesOrLimitations || undefined,
        saveAsPlan: true,
        groupId: groupId || undefined,
      });
      navigate(`/plans/${data.plan.id}`);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not save plan"));
    } finally {
      setSaving(false);
    }
  }

  const steps = ["About you", "Goals & experience", "Logistics", "Review"];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">AI Workout Generator</h1>
        <p className="text-neutral-500">Answer a few questions and Claude will build a personalized plan.</p>
      </div>

      {!preview && (
        <div className="flex items-center gap-2">
          {steps.map((label, i) => (
            <div key={label} className="flex flex-1 items-center gap-2">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                  i <= step ? "bg-brand-600 text-white" : "bg-neutral-200 text-neutral-500"
                }`}
              >
                {i + 1}
              </div>
              {i < steps.length - 1 && <div className={`h-0.5 flex-1 ${i < step ? "bg-brand-600" : "bg-neutral-200"}`} />}
            </div>
          ))}
        </div>
      )}

      {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

      {!preview && step === 0 && (
        <div className="card space-y-4 p-6">
          <h2 className="font-semibold text-neutral-900">Tell us about you</h2>
          <div className="grid grid-cols-3 gap-4">
            <Field label="Age">
              <input type="number" className="input" value={age} onChange={(e) => setAge(Number(e.target.value))} />
            </Field>
            <Field label="Weight (kg)">
              <input type="number" className="input" value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} />
            </Field>
            <Field label="Height (cm)">
              <input type="number" className="input" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} />
            </Field>
          </div>
          <NavButtons onNext={() => setStep(1)} />
        </div>
      )}

      {!preview && step === 1 && (
        <div className="card space-y-4 p-6">
          <h2 className="font-semibold text-neutral-900">Goals & experience</h2>
          <Field label="Primary goal">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {GOALS.map((g) => (
                <ChoiceButton key={g.value} active={fitnessGoal === g.value} onClick={() => setFitnessGoal(g.value as typeof fitnessGoal)}>
                  {g.label}
                </ChoiceButton>
              ))}
            </div>
          </Field>
          <Field label="Experience level">
            <div className="grid grid-cols-3 gap-2">
              {EXPERIENCE.map((lvl) => (
                <ChoiceButton key={lvl} active={experienceLevel === lvl} onClick={() => setExperienceLevel(lvl)}>
                  {lvl}
                </ChoiceButton>
              ))}
            </div>
          </Field>
          <Field label="Current activity level">
            <select className="input" value={activityLevel} onChange={(e) => setActivityLevel(e.target.value as typeof activityLevel)}>
              {ACTIVITY.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>
          </Field>
          <NavButtons onBack={() => setStep(0)} onNext={() => setStep(2)} />
        </div>
      )}

      {!preview && step === 2 && (
        <div className="card space-y-4 p-6">
          <h2 className="font-semibold text-neutral-900">Logistics</h2>
          <Field label="Days per week">
            <div className="grid grid-cols-7 gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <ChoiceButton key={d} active={daysPerWeek === d} onClick={() => setDaysPerWeek(d)}>
                  {d}
                </ChoiceButton>
              ))}
            </div>
          </Field>
          <Field label="Equipment access">
            <div className="grid grid-cols-2 gap-2">
              {EQUIPMENT.map((eq) => (
                <ChoiceButton key={eq} active={equipmentAccess === eq} onClick={() => setEquipmentAccess(eq)}>
                  {eq}
                </ChoiceButton>
              ))}
            </div>
          </Field>
          <Field label="Injuries or limitations (optional)">
            <textarea
              className="input"
              rows={2}
              value={injuriesOrLimitations}
              onChange={(e) => setInjuriesOrLimitations(e.target.value)}
              placeholder="e.g. lower back sensitivity, avoid overhead pressing"
            />
          </Field>
          <Field label="Share with a group (optional)">
            <select className="input" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
              <option value="">Just for me</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </Field>
          <div className="flex items-center justify-between pt-2">
            <button onClick={() => setStep(1)} className="btn-secondary">
              Back
            </button>
            <button onClick={handleGenerate} disabled={generating} className="btn-primary">
              {generating ? "Generating with Claude…" : "Generate my plan"}
            </button>
          </div>
        </div>
      )}

      {preview && (
        <div className="space-y-4">
          <div className="card p-6">
            <div className="mb-1 flex items-center gap-2">
              <span className="rounded-full bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-700">AI Generated</span>
            </div>
            <h2 className="text-xl font-bold text-neutral-900">{preview.planName}</h2>
            <p className="mt-1 text-neutral-600">{preview.summary}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {preview.days.map((day, idx) => (
              <div key={idx} className="card p-5">
                <h3 className="mb-3 font-semibold text-neutral-900">{day.name}</h3>
                <ul className="space-y-2 text-sm">
                  {day.exercises.map((ex, i) => (
                    <li key={i} className="flex items-baseline justify-between border-b border-neutral-50 pb-2 last:border-0">
                      <span className="font-medium text-neutral-800">{ex.name}</span>
                      <span className="text-neutral-500">
                        {ex.sets} × {ex.reps}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2">
            <button
              onClick={() => {
                setPreview(null);
                setStep(2);
              }}
              className="btn-secondary"
            >
              Adjust & regenerate
            </button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? "Saving…" : "Save this plan"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}

function ChoiceButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
        active
          ? "border-brand-600 bg-brand-50 text-brand-700"
          : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
      }`}
    >
      {children}
    </button>
  );
}

function NavButtons({ onBack, onNext }: { onBack?: () => void; onNext: () => void }) {
  return (
    <div className="flex items-center justify-between pt-2">
      {onBack ? (
        <button onClick={onBack} className="btn-secondary">
          Back
        </button>
      ) : (
        <span />
      )}
      <button onClick={onNext} className="btn-primary">
        Continue
      </button>
    </div>
  );
}
