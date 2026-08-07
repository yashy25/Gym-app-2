import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { UserApi } from "../api/endpoints";
import type { ActivityLevel, ExperienceLevel, FitnessGoal, Sex } from "../types";
import { Spinner } from "../components/LoadingScreen";
import { StatCard } from "../components/StatCard";

const SEX_OPTIONS: Sex[] = ["UNSPECIFIED", "MALE", "FEMALE", "OTHER"];
const ACTIVITY_OPTIONS: { value: ActivityLevel; label: string }[] = [
  { value: "SEDENTARY", label: "Sedentary (little/no exercise)" },
  { value: "LIGHT", label: "Light (1-3 days/week)" },
  { value: "MODERATE", label: "Moderate (3-5 days/week)" },
  { value: "ACTIVE", label: "Active (6-7 days/week)" },
  { value: "VERY_ACTIVE", label: "Very active (physical job + training)" },
];
const GOAL_OPTIONS: { value: FitnessGoal; label: string }[] = [
  { value: "LOSE_FAT", label: "Lose fat" },
  { value: "BUILD_MUSCLE", label: "Build muscle" },
  { value: "STRENGTH", label: "Get stronger" },
  { value: "IMPROVE_ENDURANCE", label: "Improve endurance" },
  { value: "GENERAL_HEALTH", label: "General health" },
  { value: "MAINTAIN", label: "Maintain fitness" },
];
const EXPERIENCE_OPTIONS: ExperienceLevel[] = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];

export default function Profile() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(user?.dateOfBirth?.slice(0, 10) ?? "");
  const [sex, setSex] = useState<Sex>(user?.sex ?? "UNSPECIFIED");
  const [heightCm, setHeightCm] = useState<number | "">(user?.heightCm ?? "");
  const [weightKg, setWeightKg] = useState<number | "">(user?.weightKg ?? "");
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(user?.activityLevel ?? "MODERATE");
  const [goal, setGoal] = useState<FitnessGoal>(user?.goal ?? "GENERAL_HEALTH");
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(user?.experienceLevel ?? "BEGINNER");
  const [dailyCalorieGoal, setDailyCalorieGoal] = useState<number | "">(user?.dailyCalorieGoal ?? "");

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [estimate, setEstimate] = useState<{ bmr: number | null; tdee: number | null }>({ bmr: null, tdee: null });

  useEffect(() => {
    UserApi.calorieSummary().then((res) => setEstimate({ bmr: res.bmr, tdee: res.tdee }));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const { user: updated } = await UserApi.updateProfile({
        name,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth).toISOString() : undefined,
        sex,
        heightCm: heightCm === "" ? undefined : heightCm,
        weightKg: weightKg === "" ? undefined : weightKg,
        activityLevel,
        goal,
        experienceLevel,
        dailyCalorieGoal: dailyCalorieGoal === "" ? undefined : dailyCalorieGoal,
      });
      setUser(updated);
      const res = await UserApi.calorieSummary();
      setEstimate({ bmr: res.bmr, tdee: res.tdee });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Profile</h1>
        <p className="mt-1 text-slate-500">
          These stats power your AI-generated workouts and calorie estimates.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard icon="🔥" label="Estimated BMR" value={estimate.bmr ? `${estimate.bmr} kcal` : "—"} hint="Calories at rest" />
        <StatCard icon="⚡" label="Estimated TDEE" value={estimate.tdee ? `${estimate.tdee} kcal` : "—"} hint="Daily calories maintenance" />
      </div>

      <form onSubmit={handleSubmit} className="card space-y-5">
        <div>
          <label className="label">Full name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Date of birth</label>
            <input
              type="date"
              className="input"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Sex</label>
            <select className="input" value={sex} onChange={(e) => setSex(e.target.value as Sex)}>
              {SEX_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s === "UNSPECIFIED" ? "Prefer not to say" : s.charAt(0) + s.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
            <label className="label">Weight (kg)</label>
            <input
              type="number"
              className="input"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value ? Number(e.target.value) : "")}
            />
          </div>
        </div>

        <div>
          <label className="label">Activity level</label>
          <select className="input" value={activityLevel} onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}>
            {ACTIVITY_OPTIONS.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Primary goal</label>
            <select className="input" value={goal} onChange={(e) => setGoal(e.target.value as FitnessGoal)}>
              {GOAL_OPTIONS.map((g) => (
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
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
            >
              {EXPERIENCE_OPTIONS.map((e) => (
                <option key={e} value={e}>
                  {e.charAt(0) + e.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label">Daily calorie goal (optional)</label>
          <input
            type="number"
            className="input"
            value={dailyCalorieGoal}
            onChange={(e) => setDailyCalorieGoal(e.target.value ? Number(e.target.value) : "")}
            placeholder="Defaults to your TDEE estimate"
          />
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          {saving && <Spinner />} {saved ? "Saved!" : "Save profile"}
        </button>
      </form>
    </div>
  );
}
