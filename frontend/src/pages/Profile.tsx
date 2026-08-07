import { FormEvent, useState } from "react";
import { useAuth } from "../context/AuthContext";
import * as usersApi from "../api/users";
import { Goal, ExperienceLevel, Gender } from "../types";

export function Profile() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(user?.dateOfBirth?.slice(0, 10) ?? "");
  const [gender, setGender] = useState<Gender | "">(user?.gender ?? "");
  const [heightCm, setHeightCm] = useState<number | "">(user?.heightCm ?? "");
  const [weightKg, setWeightKg] = useState<number | "">(user?.weightKg ?? "");
  const [goal, setGoal] = useState<Goal | "">(user?.goal ?? "");
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel | "">(user?.experienceLevel ?? "");
  const [activityLevel, setActivityLevel] = useState<number>(user?.activityLevel ?? 1.4);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const updated = await usersApi.updateMe({
        name,
        dateOfBirth: dateOfBirth || undefined,
        gender: gender || undefined,
        heightCm: heightCm === "" ? undefined : Number(heightCm),
        weightKg: weightKg === "" ? undefined : Number(weightKg),
        goal: goal || undefined,
        experienceLevel: experienceLevel || undefined,
        activityLevel,
      });
      setUser(updated);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="page-title">Profile</h1>
        <p className="text-slate-500">Keep your stats current so calorie goals and AI plans stay accurate.</p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4 p-6">
        {saved && <div className="rounded-lg bg-accent-500/10 px-3 py-2 text-sm text-accent-600">Profile updated.</div>}

        <div>
          <label className="label">Name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div>
          <label className="label">Email</label>
          <input className="input bg-slate-50 text-slate-500" value={user?.email ?? ""} disabled />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Date of birth</label>
            <input type="date" className="input" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} />
          </div>
          <div>
            <label className="label">Gender</label>
            <select className="input" value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
              <option value="">Select</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
              <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Height (cm)</label>
            <input type="number" className="input" value={heightCm} onChange={(e) => setHeightCm(e.target.value ? Number(e.target.value) : "")} />
          </div>
          <div>
            <label className="label">Weight (kg)</label>
            <input type="number" className="input" value={weightKg} onChange={(e) => setWeightKg(e.target.value ? Number(e.target.value) : "")} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Fitness goal</label>
            <select className="input" value={goal} onChange={(e) => setGoal(e.target.value as Goal)}>
              <option value="">Select</option>
              <option value="LOSE_FAT">Lose fat</option>
              <option value="BUILD_MUSCLE">Build muscle</option>
              <option value="GAIN_STRENGTH">Gain strength</option>
              <option value="IMPROVE_ENDURANCE">Improve endurance</option>
              <option value="GENERAL_FITNESS">General fitness</option>
              <option value="MAINTAIN">Maintain</option>
            </select>
          </div>
          <div>
            <label className="label">Experience level</label>
            <select className="input" value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}>
              <option value="">Select</option>
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </select>
          </div>
        </div>

        <div>
          <label className="label">Activity level (used to calculate your calorie goal)</label>
          <select className="input" value={activityLevel} onChange={(e) => setActivityLevel(Number(e.target.value))}>
            <option value={1.2}>Sedentary (little exercise)</option>
            <option value={1.375}>Lightly active (1-3 days/week)</option>
            <option value={1.55}>Moderately active (3-5 days/week)</option>
            <option value={1.725}>Very active (6-7 days/week)</option>
            <option value={1.9}>Extremely active (athlete)</option>
          </select>
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? "Saving…" : "Save profile"}
        </button>
      </form>
    </div>
  );
}
