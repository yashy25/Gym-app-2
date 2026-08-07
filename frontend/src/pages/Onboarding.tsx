import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { updateProfile } from "../api/users";
import { Button, Card, Input, Label, Select } from "../components/ui";
import { Logo } from "../components/Logo";
import { apiErrorMessage } from "../api/client";

export default function Onboarding() {
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    age: "",
    sex: "male",
    weightKg: "",
    heightCm: "",
    goal: "general_fitness",
    activityLevel: "moderate",
    experienceLevel: "beginner",
    equipment: "full_gym",
    daysPerWeek: "3",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const user = await updateProfile({
        age: Number(form.age),
        sex: form.sex,
        weightKg: Number(form.weightKg),
        heightCm: Number(form.heightCm),
        goal: form.goal,
        activityLevel: form.activityLevel,
        experienceLevel: form.experienceLevel,
        equipment: form.equipment,
        daysPerWeek: Number(form.daysPerWeek),
      });
      setUser(user);
      navigate("/app/ai-coach");
    } catch (err) {
      setError(apiErrorMessage(err, "Could not save your profile"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl">
        <div className="flex justify-center mb-8">
          <Logo />
        </div>
        <Card className="p-8">
          <h1 className="text-xl font-bold text-ink-900 text-center">Tell us about yourself</h1>
          <p className="text-sm text-ink-500 text-center mt-1 mb-6">
            This powers your AI-generated workouts and calorie targets. You can update it anytime in Settings.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="age">Age</Label>
                <Input id="age" type="number" min={10} max={100} required value={form.age} onChange={set("age")} />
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
                <Input id="weightKg" type="number" min={20} max={400} required value={form.weightKg} onChange={set("weightKg")} />
              </div>
              <div>
                <Label htmlFor="heightCm">Height (cm)</Label>
                <Input id="heightCm" type="number" min={100} max={260} required value={form.heightCm} onChange={set("heightCm")} />
              </div>
            </div>

            <div>
              <Label htmlFor="goal">Primary goal</Label>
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
                <Label htmlFor="activityLevel">Daily activity</Label>
                <Select id="activityLevel" value={form.activityLevel} onChange={set("activityLevel")}>
                  <option value="sedentary">Sedentary</option>
                  <option value="light">Lightly active</option>
                  <option value="moderate">Moderately active</option>
                  <option value="active">Active</option>
                  <option value="very_active">Very active</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="equipment">Equipment access</Label>
                <Select id="equipment" value={form.equipment} onChange={set("equipment")}>
                  <option value="full_gym">Full gym</option>
                  <option value="home_basic">Home (dumbbells/bands)</option>
                  <option value="bodyweight_only">Bodyweight only</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="daysPerWeek">Training days / week</Label>
                <Select id="daysPerWeek" value={form.daysPerWeek} onChange={set("daysPerWeek")}>
                  {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                    <option key={d} value={d}>
                      {d} days
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? "Saving…" : "Continue to AI Coach"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
