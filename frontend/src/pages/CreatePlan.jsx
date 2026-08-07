import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import client from '../api/client';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input, { Label, Select, Textarea } from '../components/ui/Input';

const emptyExercise = () => ({ name: '', sets: 3, reps: '10', restSeconds: 60, notes: '', muscleGroup: '' });
const emptyDay = (n) => ({ day: `Day ${n}`, focus: '', exercises: [emptyExercise()] });

export default function CreatePlan() {
  const navigate = useNavigate();
  const location = useLocation();
  const prefill = location.state?.prefillPlan || null;

  const [title, setTitle] = useState(prefill?.title || '');
  const [description, setDescription] = useState(prefill?.description || '');
  const [goal, setGoal] = useState(prefill?.goal || 'general_fitness');
  const [difficulty, setDifficulty] = useState(prefill?.difficulty || 'beginner');
  const [days, setDays] = useState(prefill?.days?.length ? prefill.days : [emptyDay(1)]);
  const [groupId, setGroupId] = useState('');
  const [groups, setGroups] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    client.get('/groups').then(({ data }) => setGroups(data.groups));
  }, []);

  const addDay = () => setDays((d) => [...d, emptyDay(d.length + 1)]);
  const removeDay = (i) => setDays((d) => d.filter((_, idx) => idx !== i));
  const updateDay = (i, field, value) =>
    setDays((d) => d.map((day, idx) => (idx === i ? { ...day, [field]: value } : day)));

  const addExercise = (dayIdx) =>
    setDays((d) => d.map((day, idx) => (idx === dayIdx ? { ...day, exercises: [...day.exercises, emptyExercise()] } : day)));

  const removeExercise = (dayIdx, exIdx) =>
    setDays((d) =>
      d.map((day, idx) => (idx === dayIdx ? { ...day, exercises: day.exercises.filter((_, i) => i !== exIdx) } : day))
    );

  const updateExercise = (dayIdx, exIdx, field, value) =>
    setDays((d) =>
      d.map((day, idx) =>
        idx === dayIdx
          ? { ...day, exercises: day.exercises.map((ex, i) => (i === exIdx ? { ...ex, [field]: value } : ex)) }
          : day
      )
    );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Give your plan a title');
      return;
    }
    setSaving(true);
    try {
      const { data } = await client.post('/workout-plans', {
        title,
        description,
        goal,
        difficulty,
        days,
        group: groupId || undefined,
        isAIGenerated: Boolean(prefill?.isAIGenerated),
        aiSourceAnswers: prefill?.aiSourceAnswers,
      });
      navigate(`/plans/${data.plan._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save plan');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-white">{prefill ? 'Review & save AI plan' : 'Create a workout plan'}</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="space-y-4 p-6">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Push Pull Legs" required />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="goal">Goal</Label>
              <Select id="goal" value={goal} onChange={(e) => setGoal(e.target.value)}>
                <option value="lose_weight">Lose weight</option>
                <option value="build_muscle">Build muscle</option>
                <option value="strength">Strength</option>
                <option value="improve_endurance">Endurance</option>
                <option value="general_fitness">General fitness</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="difficulty">Difficulty</Label>
              <Select id="difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="group">Share with crew (optional)</Label>
              <Select id="group" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
                <option value="">Just me</option>
                {groups.map((g) => (
                  <option key={g._id} value={g._id}>
                    {g.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </Card>

        {days.map((day, dayIdx) => (
          <Card key={dayIdx} className="space-y-4 p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="grid flex-1 grid-cols-2 gap-3">
                <Input value={day.day} onChange={(e) => updateDay(dayIdx, 'day', e.target.value)} placeholder="Day label" />
                <Input value={day.focus} onChange={(e) => updateDay(dayIdx, 'focus', e.target.value)} placeholder="Focus (e.g. Push)" />
              </div>
              {days.length > 1 && (
                <button type="button" onClick={() => removeDay(dayIdx)} className="text-ink-500 hover:text-red-400">
                  <Trash2 size={18} />
                </button>
              )}
            </div>

            <div className="space-y-3">
              {day.exercises.map((ex, exIdx) => (
                <div key={exIdx} className="grid grid-cols-12 items-center gap-2 rounded-lg border border-ink-800 p-3">
                  <Input
                    className="col-span-4"
                    placeholder="Exercise name"
                    value={ex.name}
                    onChange={(e) => updateExercise(dayIdx, exIdx, 'name', e.target.value)}
                  />
                  <Input
                    className="col-span-2"
                    type="number"
                    placeholder="Sets"
                    value={ex.sets}
                    onChange={(e) => updateExercise(dayIdx, exIdx, 'sets', Number(e.target.value))}
                  />
                  <Input
                    className="col-span-2"
                    placeholder="Reps"
                    value={ex.reps}
                    onChange={(e) => updateExercise(dayIdx, exIdx, 'reps', e.target.value)}
                  />
                  <Input
                    className="col-span-2"
                    type="number"
                    placeholder="Rest (s)"
                    value={ex.restSeconds}
                    onChange={(e) => updateExercise(dayIdx, exIdx, 'restSeconds', Number(e.target.value))}
                  />
                  <button
                    type="button"
                    onClick={() => removeExercise(dayIdx, exIdx)}
                    className="col-span-2 flex justify-center text-ink-500 hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
            <Button type="button" variant="ghost" onClick={() => addExercise(dayIdx)}>
              <Plus size={16} /> Add exercise
            </Button>
          </Card>
        ))}

        <Button type="button" variant="secondary" onClick={addDay}>
          <Plus size={16} /> Add training day
        </Button>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save plan'}
          </Button>
        </div>
      </form>
    </div>
  );
}
