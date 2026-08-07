import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getHealthSyncToken, rotateHealthSyncToken, updateProfile } from "../api/users";
import { addManualHealthEntry, listHealthEntries } from "../api/health";
import { HealthEntry } from "../api/types";
import { Badge, Button, Card, Input, Label, PageHeader, Select } from "../components/ui";
import { apiErrorMessage } from "../api/client";

export default function Settings() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name ?? "",
    age: user?.age?.toString() ?? "",
    sex: user?.sex ?? "male",
    weightKg: user?.weightKg?.toString() ?? "",
    heightCm: user?.heightCm?.toString() ?? "",
    goal: user?.goal ?? "general_fitness",
    activityLevel: user?.activityLevel ?? "moderate",
    experienceLevel: user?.experienceLevel ?? "beginner",
    equipment: user?.equipment ?? "full_gym",
    daysPerWeek: user?.daysPerWeek?.toString() ?? "3",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      const updated = await updateProfile({
        name: form.name,
        age: form.age ? Number(form.age) : undefined,
        sex: form.sex,
        weightKg: form.weightKg ? Number(form.weightKg) : undefined,
        heightCm: form.heightCm ? Number(form.heightCm) : undefined,
        goal: form.goal,
        activityLevel: form.activityLevel,
        experienceLevel: form.experienceLevel,
        equipment: form.equipment,
        daysPerWeek: form.daysPerWeek ? Number(form.daysPerWeek) : undefined,
      });
      setUser(updated);
      setSuccess(true);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not save profile"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="Settings" description="Manage your profile, training preferences, and integrations." />

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="font-semibold text-ink-900 mb-4">Profile</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Full name</Label>
              <Input id="name" value={form.name} onChange={set("name")} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="age">Age</Label>
                <Input id="age" type="number" value={form.age} onChange={set("age")} />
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
                <Input id="weightKg" type="number" value={form.weightKg} onChange={set("weightKg")} />
              </div>
              <div>
                <Label htmlFor="heightCm">Height (cm)</Label>
                <Input id="heightCm" type="number" value={form.heightCm} onChange={set("heightCm")} />
              </div>
            </div>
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
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="experienceLevel">Experience</Label>
                <Select id="experienceLevel" value={form.experienceLevel} onChange={set("experienceLevel")}>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="activityLevel">Activity level</Label>
                <Select id="activityLevel" value={form.activityLevel} onChange={set("activityLevel")}>
                  <option value="sedentary">Sedentary</option>
                  <option value="light">Lightly active</option>
                  <option value="moderate">Moderately active</option>
                  <option value="active">Active</option>
                  <option value="very_active">Very active</option>
                </Select>
              </div>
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

            {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
            {success && <p className="text-sm text-brand-700 bg-brand-50 rounded-lg px-3 py-2">Profile saved.</p>}

            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save profile"}
            </Button>
          </form>
        </Card>

        <div className="space-y-6">
          <AppleHealthCard />
          <Card className="p-6">
            <h2 className="font-semibold text-ink-900 mb-2">Account</h2>
            <p className="text-sm text-ink-500">
              Signed in as <span className="font-medium text-ink-800">{user?.email}</span> via{" "}
              <Badge tone="ink">{user?.provider}</Badge>
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

function AppleHealthCard() {
  const [token, setToken] = useState<string | null>(null);
  const [entries, setEntries] = useState<HealthEntry[]>([]);
  const [showManual, setShowManual] = useState(false);

  const load = async () => {
    const [t, e] = await Promise.all([getHealthSyncToken(), listHealthEntries()]);
    setToken(t);
    setEntries(e);
  };

  useEffect(() => {
    load();
  }, []);

  const apiUrl = (import.meta.env.VITE_API_URL as string) ?? "http://localhost:4000/api";

  return (
    <Card className="p-6">
      <h2 className="font-semibold text-ink-900 mb-2">Connect Apple Health</h2>
      <p className="text-sm text-ink-500 mb-4">
        Native HealthKit access requires an iOS app, so Summit connects via a webhook: use an export tool like{" "}
        <span className="font-medium text-ink-700">Health Auto Export</span> (or an iOS Shortcut) to push your active
        calories, workouts, and steps to Summit automatically.
      </p>

      <div className="bg-ink-50 rounded-xl p-4 text-xs font-mono text-ink-600 break-all mb-3">
        POST {apiUrl}/health-sync/sync
        <br />
        Header: X-Health-Sync-Token: {token ?? "…"}
      </div>

      <div className="flex gap-2 mb-4">
        <Button
          size="sm"
          variant="secondary"
          onClick={async () => {
            const t = await rotateHealthSyncToken();
            setToken(t);
          }}
        >
          Rotate token
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setShowManual((v) => !v)}>
          {showManual ? "Hide manual entry" : "Add a workout manually"}
        </Button>
      </div>

      {showManual && <ManualHealthEntryForm onAdded={load} />}

      {entries.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-semibold text-ink-400 uppercase mb-2">Recent synced activity</p>
          <ul className="divide-y divide-ink-100">
            {entries.slice(0, 5).map((e) => (
              <li key={e.id} className="py-2 text-sm flex items-center justify-between">
                <span className="text-ink-700">{e.workoutType ?? "Activity"} · {new Date(e.date).toLocaleDateString()}</span>
                <span className="text-ink-400">{e.activeCalories ?? 0} kcal</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

function ManualHealthEntryForm({ onAdded }: { onAdded: () => void }) {
  const [workoutType, setWorkoutType] = useState("");
  const [activeCalories, setActiveCalories] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addManualHealthEntry({
        workoutType: workoutType || undefined,
        activeCalories: activeCalories ? Number(activeCalories) : undefined,
        durationMinutes: durationMinutes ? Number(durationMinutes) : undefined,
      });
      setWorkoutType("");
      setActiveCalories("");
      setDurationMinutes("");
      onAdded();
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-3 gap-2 mb-2">
      <Input placeholder="Workout type" value={workoutType} onChange={(e) => setWorkoutType(e.target.value)} />
      <Input type="number" placeholder="Calories" value={activeCalories} onChange={(e) => setActiveCalories(e.target.value)} />
      <Input type="number" placeholder="Minutes" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} />
      <Button type="submit" size="sm" className="col-span-3" disabled={loading}>
        {loading ? "Adding…" : "Add entry"}
      </Button>
    </form>
  );
}
