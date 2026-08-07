import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { createPlan, PlanDayInput } from "../api/plans";
import { fetchGroups } from "../api/groups";
import { apiErrorMessage } from "../api/client";

const GOALS = ["LOSE_WEIGHT", "BUILD_MUSCLE", "IMPROVE_ENDURANCE", "GENERAL_FITNESS", "STRENGTH", "MAINTAIN"];
const LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];

function emptyDay(index: number): PlanDayInput {
  return {
    name: `Day ${index + 1}`,
    exercises: [{ name: "", sets: 3, reps: "8-12", muscleGroup: "", restSeconds: 60 }],
  };
}

export default function PlanEditor() {
  const navigate = useNavigate();
  const { data: groups } = useQuery({ queryKey: ["groups"], queryFn: fetchGroups });

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [goal, setGoal] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [groupId, setGroupId] = useState("");
  const [days, setDays] = useState<PlanDayInput[]>([emptyDay(0)]);
  const [submitting, setSubmitting] = useState(false);

  function updateDay(index: number, patch: Partial<PlanDayInput>) {
    setDays((prev) => prev.map((d, i) => (i === index ? { ...d, ...patch } : d)));
  }

  function updateExercise(dayIndex: number, exIndex: number, patch: Partial<PlanDayInput["exercises"][number]>) {
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIndex
          ? { ...d, exercises: d.exercises.map((ex, j) => (j === exIndex ? { ...ex, ...patch } : ex)) }
          : d
      )
    );
  }

  function addExercise(dayIndex: number) {
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIndex
          ? { ...d, exercises: [...d.exercises, { name: "", sets: 3, reps: "8-12", muscleGroup: "", restSeconds: 60 }] }
          : d
      )
    );
  }

  function removeExercise(dayIndex: number, exIndex: number) {
    setDays((prev) =>
      prev.map((d, i) => (i === dayIndex ? { ...d, exercises: d.exercises.filter((_, j) => j !== exIndex) } : d))
    );
  }

  function addDay() {
    setDays((prev) => [...prev, emptyDay(prev.length)]);
  }

  function removeDay(index: number) {
    setDays((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit() {
    if (!name.trim()) {
      toast.error("Give your plan a name");
      return;
    }
    setSubmitting(true);
    try {
      const plan = await createPlan({
        name,
        description: description || undefined,
        goal: goal || undefined,
        difficulty: difficulty || undefined,
        groupId: groupId || undefined,
        days: days.map((d) => ({ ...d, exercises: d.exercises.filter((ex) => ex.name.trim()) })),
      });
      toast.success("Plan created");
      navigate(`/plans/${plan.id}`);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Unable to create plan"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Create a Workout Plan</h1>
        <p className="mt-1 text-sm text-ink-500">Build a custom plan and optionally share it with a gym group.</p>
      </div>

      <div className="card space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Plan name</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Summer Strength Block" />
          </div>
          <div>
            <label className="label">Share with group (optional)</label>
            <select className="input" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
              <option value="">Just me</option>
              {groups?.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label">Description</label>
          <textarea
            className="input"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this plan for?"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Goal</label>
            <select className="input" value={goal} onChange={(e) => setGoal(e.target.value)}>
              <option value="">Select a goal</option>
              {GOALS.map((g) => (
                <option key={g} value={g}>
                  {g.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Difficulty</label>
            <select className="input" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="">Select a level</option>
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {days.map((day, dayIndex) => (
          <div key={dayIndex} className="card">
            <div className="mb-3 flex items-center justify-between gap-2">
              <input
                className="input max-w-xs font-semibold"
                value={day.name}
                onChange={(e) => updateDay(dayIndex, { name: e.target.value })}
              />
              {days.length > 1 && (
                <button onClick={() => removeDay(dayIndex)} className="text-ink-400 hover:text-red-600">
                  <Trash2 size={16} />
                </button>
              )}
            </div>

            <div className="space-y-2">
              {day.exercises.map((ex, exIndex) => (
                <div key={exIndex} className="grid grid-cols-12 items-center gap-2">
                  <input
                    className="input col-span-4"
                    placeholder="Exercise name"
                    value={ex.name}
                    onChange={(e) => updateExercise(dayIndex, exIndex, { name: e.target.value })}
                  />
                  <input
                    className="input col-span-3"
                    placeholder="Muscle group"
                    value={ex.muscleGroup}
                    onChange={(e) => updateExercise(dayIndex, exIndex, { muscleGroup: e.target.value })}
                  />
                  <input
                    className="input col-span-1"
                    type="number"
                    min={1}
                    placeholder="Sets"
                    value={ex.sets}
                    onChange={(e) => updateExercise(dayIndex, exIndex, { sets: Number(e.target.value) })}
                  />
                  <input
                    className="input col-span-2"
                    placeholder="Reps"
                    value={ex.reps}
                    onChange={(e) => updateExercise(dayIndex, exIndex, { reps: e.target.value })}
                  />
                  <input
                    className="input col-span-1"
                    type="number"
                    min={0}
                    placeholder="Rest(s)"
                    value={ex.restSeconds}
                    onChange={(e) => updateExercise(dayIndex, exIndex, { restSeconds: Number(e.target.value) })}
                  />
                  <button
                    onClick={() => removeExercise(dayIndex, exIndex)}
                    className="col-span-1 flex justify-center text-ink-400 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <button onClick={() => addExercise(dayIndex)} className="btn-secondary mt-3 text-xs">
              <Plus size={14} />
              Add exercise
            </button>
          </div>
        ))}

        <button onClick={addDay} className="btn-secondary">
          <Plus size={16} />
          Add training day
        </button>
      </div>

      <div className="flex justify-end gap-3">
        <button onClick={() => navigate(-1)} className="btn-secondary">
          Cancel
        </button>
        <button onClick={handleSubmit} disabled={submitting} className="btn-primary">
          {submitting ? "Saving..." : "Save plan"}
        </button>
      </div>
    </div>
  );
}
