import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as aiApi from "../api/ai";
import { Goal, ExperienceLevel, Gender, Equipment } from "../types";

const goalOptions: { value: Goal; label: string }[] = [
  { value: "LOSE_FAT", label: "Lose fat" },
  { value: "BUILD_MUSCLE", label: "Build muscle" },
  { value: "GAIN_STRENGTH", label: "Gain strength" },
  { value: "IMPROVE_ENDURANCE", label: "Improve endurance" },
  { value: "GENERAL_FITNESS", label: "General fitness" },
  { value: "MAINTAIN", label: "Maintain current physique" },
];

const levelOptions: { value: ExperienceLevel; label: string }[] = [
  { value: "BEGINNER", label: "Beginner (0-1 years)" },
  { value: "INTERMEDIATE", label: "Intermediate (1-3 years)" },
  { value: "ADVANCED", label: "Advanced (3+ years)" },
];

const equipmentOptions: { value: Equipment; label: string }[] = [
  { value: "FULL_GYM", label: "Full gym (barbells, machines, cables)" },
  { value: "HOME_DUMBBELLS", label: "Home gym (dumbbells / kettlebells)" },
  { value: "BODYWEIGHT_ONLY", label: "Bodyweight only" },
];

export function AIGenerator() {
  const navigate = useNavigate();
  const [goal, setGoal] = useState<Goal>("BUILD_MUSCLE");
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>("BEGINNER");
  const [age, setAge] = useState(25);
  const [weightKg, setWeightKg] = useState(70);
  const [heightCm, setHeightCm] = useState(175);
  const [gender, setGender] = useState<Gender>("PREFER_NOT_TO_SAY");
  const [daysPerWeek, setDaysPerWeek] = useState(3);
  const [equipment, setEquipment] = useState<Equipment>("FULL_GYM");
  const [injuries, setInjuries] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ generatedBy: "ai" | "rule-based"; planId: string; planName: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setResult(null);
    try {
      const { plan, generatedBy } = await aiApi.generatePlan({
        goal,
        experienceLevel,
        age,
        weightKg,
        heightCm,
        gender,
        daysPerWeek,
        equipment,
        injuries: injuries || undefined,
        notes: notes || undefined,
      });
      setResult({ generatedBy, planId: plan.id, planName: plan.name });
    } catch (err: any) {
      setError(err.response?.data?.error ?? "Could not generate a plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="page-title">AI Workout Generator</h1>
        <p className="text-slate-500">Answer a few questions and get a personalized training plan built for you.</p>
      </div>

      {result ? (
        <div className="card space-y-4 p-8 text-center">
          <div className="text-4xl">🎉</div>
          <h2 className="text-xl font-semibold">Your plan is ready: {result.planName}</h2>
          <p className="text-sm text-slate-500">
            {result.generatedBy === "ai" ? "Personalized by Claude AI" : "Built with our training-science rule engine"}
          </p>
          <div className="flex justify-center gap-3">
            <button className="btn-primary" onClick={() => navigate(`/app/plans/${result.planId}`)}>
              View my plan
            </button>
            <button className="btn-secondary" onClick={() => setResult(null)}>
              Generate another
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card space-y-5 p-6">
          {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

          <div>
            <label className="label">What's your main goal?</label>
            <select className="input" value={goal} onChange={(e) => setGoal(e.target.value as Goal)}>
              {goalOptions.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Experience level</label>
            <select className="input" value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}>
              {levelOptions.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Age</label>
              <input type="number" min={13} max={100} className="input" value={age} onChange={(e) => setAge(Number(e.target.value))} />
            </div>
            <div>
              <label className="label">Weight (kg)</label>
              <input type="number" min={30} max={300} className="input" value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} />
            </div>
            <div>
              <label className="label">Height (cm)</label>
              <input type="number" min={120} max={250} className="input" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} />
            </div>
          </div>

          <div>
            <label className="label">Gender</label>
            <select className="input" value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
              <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
            </select>
          </div>

          <div>
            <label className="label">Days per week you can train: {daysPerWeek}</label>
            <input type="range" min={1} max={6} className="w-full" value={daysPerWeek} onChange={(e) => setDaysPerWeek(Number(e.target.value))} />
          </div>

          <div>
            <label className="label">Available equipment</label>
            <select className="input" value={equipment} onChange={(e) => setEquipment(e.target.value as Equipment)}>
              {equipmentOptions.map((eq) => (
                <option key={eq.value} value={eq.value}>
                  {eq.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Injuries or limitations (optional)</label>
            <input className="input" value={injuries} onChange={(e) => setInjuries(e.target.value)} placeholder="e.g. lower back pain, knee injury" />
          </div>

          <div>
            <label className="label">Anything else to consider? (optional)</label>
            <textarea className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Building your plan…" : "Generate my workout plan"}
          </button>
        </form>
      )}
    </div>
  );
}
