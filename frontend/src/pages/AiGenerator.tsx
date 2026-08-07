import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AiApi, GroupApi, PlanApi } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import type { AiGeneratedPlan, ExperienceLevel, FitnessGoal, Sex, WorkoutGroup } from "../types";
import { Spinner } from "../components/LoadingScreen";
import { ApiRequestError } from "../api/client";

const GOALS: { value: FitnessGoal; label: string }[] = [
  { value: "LOSE_FAT", label: "Lose fat" },
  { value: "BUILD_MUSCLE", label: "Build muscle" },
  { value: "STRENGTH", label: "Get stronger" },
  { value: "IMPROVE_ENDURANCE", label: "Improve endurance" },
  { value: "GENERAL_HEALTH", label: "General health" },
  { value: "MAINTAIN", label: "Maintain fitness" },
];

const EXPERIENCE: { value: ExperienceLevel; label: string }[] = [
  { value: "BEGINNER", label: "Beginner (0-1 yr)" },
  { value: "INTERMEDIATE", label: "Intermediate (1-3 yrs)" },
  { value: "ADVANCED", label: "Advanced (3+ yrs)" },
];

export default function AiGenerator() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [groups, setGroups] = useState<WorkoutGroup[]>([]);

  const [goal, setGoal] = useState<FitnessGoal>(user?.goal ?? "GENERAL_HEALTH");
  const [experience, setExperience] = useState<ExperienceLevel>(user?.experienceLevel ?? "BEGINNER");
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [sessionLength, setSessionLength] = useState(60);
  const [equipment, setEquipment] = useState("Full commercial gym (barbells, dumbbells, machines, cables)");
  const [injuries, setInjuries] = useState("");
  const [age, setAge] = useState<number | "">("");
  const [weightKg, setWeightKg] = useState<number | "">(user?.weightKg ?? "");
  const [heightCm, setHeightCm] = useState<number | "">(user?.heightCm ?? "");
  const [sex, setSex] = useState<Sex>(user?.sex ?? "UNSPECIFIED");
  const [groupId, setGroupId] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiGeneratedPlan | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    GroupApi.list().then(({ groups }) => setGroups(groups));
  }, []);

  async function handleGenerate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setResult(null);
    try {
      const { generated } = await AiApi.generate({
        goal,
        experience,
        daysPerWeek,
        sessionLength,
        equipment,
        injuries: injuries || undefined,
        age: age === "" ? undefined : age,
        weightKg: weightKg === "" ? undefined : weightKg,
        heightCm: heightCm === "" ? undefined : heightCm,
        sex,
      });
      setResult(generated);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to generate a workout plan");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!result) return;
    setLoading(true);
    setError(null);
    try {
      const { plan } = await PlanApi.create({
        name: result.planName,
        description: result.summary,
        days: result.days,
        isAiGenerated: true,
        aiRationale: result.summary,
        groupId: groupId || undefined,
      });
      setSaved(true);
      setTimeout(() => navigate(`/app/plans/${plan.id}`), 600);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to save plan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">AI Workout Generator</h1>
        <p className="mt-1 text-slate-500">
          Tell us about your goals and we'll build a personalized training plan powered by Claude.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form onSubmit={handleGenerate} className="card space-y-4">
          <div>
            <label className="label">Primary goal</label>
            <select className="input" value={goal} onChange={(e) => setGoal(e.target.value as FitnessGoal)}>
              {GOALS.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Experience level</label>
            <select
              className="input"
              value={experience}
              onChange={(e) => setExperience(e.target.value as ExperienceLevel)}
            >
              {EXPERIENCE.map((ex) => (
                <option key={ex.value} value={ex.value}>
                  {ex.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Days per week</label>
              <input
                type="number"
                min={1}
                max={7}
                className="input"
                value={daysPerWeek}
                onChange={(e) => setDaysPerWeek(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="label">Session length (min)</label>
              <input
                type="number"
                min={15}
                max={180}
                step={5}
                className="input"
                value={sessionLength}
                onChange={(e) => setSessionLength(Number(e.target.value))}
              />
            </div>
          </div>

          <div>
            <label className="label">Available equipment</label>
            <textarea
              className="input"
              rows={2}
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
              placeholder="e.g. dumbbells + pull-up bar at home"
            />
          </div>

          <div>
            <label className="label">Injuries or limitations (optional)</label>
            <input
              className="input"
              value={injuries}
              onChange={(e) => setInjuries(e.target.value)}
              placeholder="e.g. lower back sensitivity"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className="label">Age</label>
              <input
                type="number"
                className="input"
                value={age}
                onChange={(e) => setAge(e.target.value ? Number(e.target.value) : "")}
              />
            </div>
            <div>
              <label className="label">Weight (kg)</label>
              <input
                type="number"
                className="input"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value ? Number(e.target.value) : "")}
              />
            </div>
            <div>
              <label className="label">Height (cm)</label>
              <input
                type="number"
                className="input"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value ? Number(e.target.value) : "")}
              />
            </div>
            <div>
              <label className="label">Sex</label>
              <select className="input" value={sex} onChange={(e) => setSex(e.target.value as Sex)}>
                <option value="UNSPECIFIED">Prefer not to say</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading && <Spinner />} Generate my workout plan
          </button>
        </form>

        <div className="card">
          {!result && !loading && (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center text-slate-400">
              <span className="text-4xl">✨</span>
              <p className="mt-3">Your AI-generated plan will appear here.</p>
            </div>
          )}
          {loading && !result && (
            <div className="flex h-full flex-col items-center justify-center gap-3 py-16 text-slate-400">
              <Spinner className="h-6 w-6" />
              <p>Building your plan…</p>
            </div>
          )}
          {result && (
            <div>
              <h2 className="text-lg font-bold text-ink-900">{result.planName}</h2>
              <p className="mt-2 text-sm text-slate-600">{result.summary}</p>

              <div className="mt-4 space-y-4">
                {result.days.map((day, i) => (
                  <div key={i} className="rounded-lg border border-slate-100 p-3">
                    <p className="font-semibold text-ink-900">{day.name}</p>
                    <ul className="mt-2 space-y-1 text-sm text-slate-600">
                      {day.exercises.map((ex, j) => (
                        <li key={j}>
                          {ex.name} — {ex.sets} × {ex.reps}
                          {ex.restSeconds ? `, ${ex.restSeconds}s rest` : ""}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-3 border-t border-slate-100 pt-4">
                {groups.length > 0 && (
                  <div>
                    <label className="label">Share with a group (optional)</label>
                    <select className="input" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
                      <option value="">Just for me</option>
                      {groups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <button onClick={handleSave} disabled={loading} className="btn-primary w-full">
                  {loading && <Spinner />} {saved ? "Saved!" : "Save this plan"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
