import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../components/layout/AuthLayout';
import Input, { Label, Select } from '../components/ui/Input';
import Button from '../components/ui/Button';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';

const EQUIPMENT_OPTIONS = [
  { value: 'bodyweight', label: 'Bodyweight only' },
  { value: 'dumbbells', label: 'Dumbbells' },
  { value: 'barbell', label: 'Barbell' },
  { value: 'bench', label: 'Bench' },
  { value: 'squat_rack', label: 'Squat rack' },
  { value: 'pull_up_bar', label: 'Pull-up bar' },
  { value: 'cables', label: 'Cable machine' },
  { value: 'machines', label: 'Gym machines' },
  { value: 'treadmill', label: 'Treadmill' },
  { value: 'jump_rope', label: 'Jump rope' },
];

export default function Onboarding() {
  const { updateUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    age: '',
    weightKg: '',
    heightCm: '',
    gender: 'prefer_not_to_say',
    fitnessGoal: 'general_fitness',
    experienceLevel: 'beginner',
    activityLevel: 'moderate',
    daysPerWeek: 3,
    equipment: ['bodyweight'],
  });
  const [saving, setSaving] = useState(false);

  const toggleEquipment = (value) => {
    setForm((f) => ({
      ...f,
      equipment: f.equipment.includes(value) ? f.equipment.filter((e) => e !== value) : [...f.equipment, value],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await client.put('/users/profile', form);
      updateUser(data.user);
      navigate('/dashboard');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthLayout title="Tell us about you" subtitle="This powers your AI workout plan and calorie targets.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label htmlFor="age">Age</Label>
            <Input id="age" type="number" min="10" max="100" required value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="weightKg">Weight (kg)</Label>
            <Input id="weightKg" type="number" min="20" max="400" required value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="heightCm">Height (cm)</Label>
            <Input id="heightCm" type="number" min="100" max="250" required value={form.heightCm} onChange={(e) => setForm({ ...form, heightCm: e.target.value })} />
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

        <div>
          <Label htmlFor="fitnessGoal">Primary goal</Label>
          <Select id="fitnessGoal" value={form.fitnessGoal} onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })}>
            <option value="lose_weight">Lose weight</option>
            <option value="build_muscle">Build muscle</option>
            <option value="strength">Get stronger</option>
            <option value="improve_endurance">Improve endurance</option>
            <option value="general_fitness">General fitness</option>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="experienceLevel">Experience</Label>
            <Select id="experienceLevel" value={form.experienceLevel} onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="activityLevel">Daily activity</Label>
            <Select id="activityLevel" value={form.activityLevel} onChange={(e) => setForm({ ...form, activityLevel: e.target.value })}>
              <option value="sedentary">Sedentary</option>
              <option value="light">Lightly active</option>
              <option value="moderate">Moderately active</option>
              <option value="active">Active</option>
              <option value="very_active">Very active</option>
            </Select>
          </div>
        </div>

        <div>
          <Label htmlFor="daysPerWeek">Days per week you can train: {form.daysPerWeek}</Label>
          <input
            id="daysPerWeek"
            type="range"
            min="1"
            max="7"
            value={form.daysPerWeek}
            onChange={(e) => setForm({ ...form, daysPerWeek: Number(e.target.value) })}
            className="w-full accent-brand-500"
          />
        </div>

        <div>
          <Label>Available equipment</Label>
          <div className="flex flex-wrap gap-2">
            {EQUIPMENT_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.value}
                onClick={() => toggleEquipment(opt.value)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  form.equipment.includes(opt.value)
                    ? 'border-brand-500 bg-brand-500/15 text-brand-300'
                    : 'border-ink-700 text-ink-400 hover:border-ink-600'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <Button type="submit" className="w-full" disabled={saving}>
          {saving ? 'Saving…' : 'Finish setup'}
        </Button>
      </form>
    </AuthLayout>
  );
}
