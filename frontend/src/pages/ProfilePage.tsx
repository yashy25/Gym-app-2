import { FormEvent, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api, apiErrorMessage } from "../api/client";

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [age, setAge] = useState(user?.age ?? "");
  const [sex, setSex] = useState(user?.sex ?? "");
  const [heightCm, setHeightCm] = useState(user?.heightCm ?? "");
  const [weightKg, setWeightKg] = useState(user?.weightKg ?? "");
  const [activityLevel, setActivityLevel] = useState(user?.activityLevel ?? "");
  const [fitnessGoal, setFitnessGoal] = useState(user?.fitnessGoal ?? "");
  const [equipmentAccess, setEquipmentAccess] = useState(user?.equipmentAccess ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const { data } = await api.patch("/users/me", {
        age: age === "" ? undefined : Number(age),
        sex: sex || undefined,
        heightCm: heightCm === "" ? undefined : Number(heightCm),
        weightKg: weightKg === "" ? undefined : Number(weightKg),
        activityLevel: activityLevel || undefined,
        fitnessGoal: fitnessGoal || undefined,
        equipmentAccess: equipmentAccess || undefined,
      });
      setUser(data.user);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not update profile"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Your profile</h1>
        <p className="text-neutral-500">
          These details power your calorie target and help the AI generator tailor your workouts.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4 p-6">
        <div className="flex items-center gap-3">
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} className="h-14 w-14 rounded-full object-cover" alt="" />
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-700">
              {user?.name?.[0]?.toUpperCase()}
            </span>
          )}
          <div>
            <p className="font-semibold text-neutral-900">{user?.name}</p>
            <p className="text-sm text-neutral-500">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Age</label>
            <input type="number" className="input" value={age} onChange={(e) => setAge(e.target.value === "" ? "" : Number(e.target.value))} />
          </div>
          <div>
            <label className="label">Sex</label>
            <select className="input" value={sex ?? ""} onChange={(e) => setSex(e.target.value as typeof sex)}>
              <option value="">Prefer not to say</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div>
            <label className="label">Height (cm)</label>
            <input
              type="number"
              className="input"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </div>
          <div>
            <label className="label">Weight (kg)</label>
            <input
              type="number"
              className="input"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </div>
        </div>

        <div>
          <label className="label">Activity level</label>
          <select className="input" value={activityLevel ?? ""} onChange={(e) => setActivityLevel(e.target.value as typeof activityLevel)}>
            <option value="">Select…</option>
            <option value="SEDENTARY">Sedentary</option>
            <option value="LIGHTLY_ACTIVE">Lightly active</option>
            <option value="MODERATELY_ACTIVE">Moderately active</option>
            <option value="VERY_ACTIVE">Very active</option>
            <option value="EXTREMELY_ACTIVE">Extremely active</option>
          </select>
        </div>

        <div>
          <label className="label">Fitness goal</label>
          <select className="input" value={fitnessGoal ?? ""} onChange={(e) => setFitnessGoal(e.target.value as typeof fitnessGoal)}>
            <option value="">Select…</option>
            <option value="LOSE_FAT">Lose fat</option>
            <option value="BUILD_MUSCLE">Build muscle</option>
            <option value="MAINTAIN">Maintain</option>
            <option value="IMPROVE_ENDURANCE">Improve endurance</option>
            <option value="GENERAL_HEALTH">General health</option>
          </select>
        </div>

        <div>
          <label className="label">Equipment access</label>
          <input
            className="input"
            value={equipmentAccess ?? ""}
            onChange={(e) => setEquipmentAccess(e.target.value)}
            placeholder="Full gym, dumbbells only, bodyweight…"
          />
        </div>

        {user?.dailyCalorieTarget && (
          <div className="rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-800">
            Your estimated daily calorie target is <strong>{user.dailyCalorieTarget} kcal</strong>.
          </div>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={saving} className="btn-primary w-full">
          {saving ? "Saving…" : saved ? "Saved ✓" : "Save profile"}
        </button>
      </form>
    </div>
  );
}
