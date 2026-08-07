import { useState } from 'react';
import { Save } from 'lucide-react';
import client from '../api/client';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input, { Label, Select } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    age: user?.age || '',
    weightKg: user?.weightKg || '',
    heightCm: user?.heightCm || '',
    gender: user?.gender || 'prefer_not_to_say',
    fitnessGoal: user?.fitnessGoal || 'general_fitness',
    experienceLevel: user?.experienceLevel || 'beginner',
    activityLevel: user?.activityLevel || 'moderate',
    daysPerWeek: user?.daysPerWeek || 3,
    dailyCalorieGoal: user?.dailyCalorieGoal || 2200,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await client.put('/users/profile', form);
      updateUser(data.user);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Profile</h1>
        <p className="mt-1 text-sm text-ink-400">Keep this up to date so the AI generator and calorie tracker stay accurate.</p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label htmlFor="age">Age</Label>
              <Input id="age" type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="weightKg">Weight (kg)</Label>
              <Input id="weightKg" type="number" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="heightCm">Height (cm)</Label>
              <Input id="heightCm" type="number" value={form.heightCm} onChange={(e) => setForm({ ...form, heightCm: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="gender">Gender</Label>
            <Select id="gender" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="fitnessGoal">Goal</Label>
              <Select id="fitnessGoal" value={form.fitnessGoal} onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })}>
                <option value="lose_weight">Lose weight</option>
                <option value="build_muscle">Build muscle</option>
                <option value="strength">Strength</option>
                <option value="improve_endurance">Endurance</option>
                <option value="general_fitness">General fitness</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="experienceLevel">Experience</Label>
              <Select id="experienceLevel" value={form.experienceLevel} onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="activityLevel">Activity level</Label>
              <Select id="activityLevel" value={form.activityLevel} onChange={(e) => setForm({ ...form, activityLevel: e.target.value })}>
                <option value="sedentary">Sedentary</option>
                <option value="light">Lightly active</option>
                <option value="moderate">Moderately active</option>
                <option value="active">Active</option>
                <option value="very_active">Very active</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="dailyCalorieGoal">Daily calorie goal</Label>
              <Input
                id="dailyCalorieGoal"
                type="number"
                value={form.dailyCalorieGoal}
                onChange={(e) => setForm({ ...form, dailyCalorieGoal: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button type="submit" disabled={saving}>
              <Save size={16} /> {saving ? 'Saving…' : 'Save changes'}
            </Button>
            {saved && <span className="text-sm text-accent-400">Saved!</span>}
          </div>
        </form>
      </Card>
    </div>
  );
}
