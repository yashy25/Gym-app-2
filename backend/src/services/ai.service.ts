import axios from "axios";
import { env } from "../config/env";

export interface Questionnaire {
  goal: "lose_weight" | "build_muscle" | "endurance" | "general_fitness" | "strength";
  age: number;
  sex: "male" | "female" | "other";
  weightKg: number;
  heightCm?: number;
  experienceLevel: "beginner" | "intermediate" | "advanced";
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "very_active";
  equipment: "full_gym" | "home_basic" | "bodyweight_only";
  daysPerWeek: number;
  injuriesOrNotes?: string;
}

export interface GeneratedExercise {
  name: string;
  muscleGroup: string;
  sets: number;
  reps: string;
  restSeconds: number;
  notes?: string;
  order: number;
}

export interface GeneratedDay {
  dayOfWeek: number;
  label: string;
  order: number;
  exercises: GeneratedExercise[];
}

export interface GeneratedPlan {
  title: string;
  description: string;
  goal: string;
  daysPerWeek: number;
  difficulty: string;
  days: GeneratedDay[];
  aiNotes?: string;
  source: "anthropic" | "rule_based";
}

const REP_SCHEMES: Record<Questionnaire["goal"], { reps: string; rest: number; setsBump: number }> = {
  build_muscle: { reps: "8-12", rest: 75, setsBump: 0 },
  strength: { reps: "3-6", rest: 150, setsBump: 1 },
  lose_weight: { reps: "12-15", rest: 40, setsBump: 0 },
  endurance: { reps: "15-20", rest: 30, setsBump: -1 },
  general_fitness: { reps: "10-12", rest: 60, setsBump: 0 },
};

type Equipment = Questionnaire["equipment"];

interface ExerciseDef {
  name: string;
  muscleGroup: string;
  equipment: Equipment[];
}

const LIBRARY: Record<string, ExerciseDef[]> = {
  chest: [
    { name: "Barbell Bench Press", muscleGroup: "chest", equipment: ["full_gym"] },
    { name: "Incline Dumbbell Press", muscleGroup: "chest", equipment: ["full_gym", "home_basic"] },
    { name: "Push-Ups", muscleGroup: "chest", equipment: ["full_gym", "home_basic", "bodyweight_only"] },
    { name: "Dumbbell Flyes", muscleGroup: "chest", equipment: ["full_gym", "home_basic"] },
  ],
  back: [
    { name: "Pull-Ups", muscleGroup: "back", equipment: ["full_gym", "home_basic", "bodyweight_only"] },
    { name: "Barbell Bent-Over Row", muscleGroup: "back", equipment: ["full_gym"] },
    { name: "Lat Pulldown", muscleGroup: "back", equipment: ["full_gym"] },
    { name: "Single-Arm Dumbbell Row", muscleGroup: "back", equipment: ["full_gym", "home_basic"] },
    { name: "Inverted Rows / Band Rows", muscleGroup: "back", equipment: ["bodyweight_only", "home_basic"] },
  ],
  shoulders: [
    { name: "Overhead Barbell Press", muscleGroup: "shoulders", equipment: ["full_gym"] },
    { name: "Dumbbell Shoulder Press", muscleGroup: "shoulders", equipment: ["full_gym", "home_basic"] },
    { name: "Lateral Raises", muscleGroup: "shoulders", equipment: ["full_gym", "home_basic"] },
    { name: "Pike Push-Ups", muscleGroup: "shoulders", equipment: ["bodyweight_only"] },
  ],
  legs: [
    { name: "Barbell Back Squat", muscleGroup: "legs", equipment: ["full_gym"] },
    { name: "Romanian Deadlift", muscleGroup: "legs", equipment: ["full_gym", "home_basic"] },
    { name: "Walking Lunges", muscleGroup: "legs", equipment: ["full_gym", "home_basic", "bodyweight_only"] },
    { name: "Leg Press", muscleGroup: "legs", equipment: ["full_gym"] },
    { name: "Bodyweight Squats", muscleGroup: "legs", equipment: ["bodyweight_only"] },
    { name: "Bulgarian Split Squats", muscleGroup: "legs", equipment: ["full_gym", "home_basic", "bodyweight_only"] },
    { name: "Calf Raises", muscleGroup: "legs", equipment: ["full_gym", "home_basic", "bodyweight_only"] },
  ],
  arms: [
    { name: "Barbell Curl", muscleGroup: "arms", equipment: ["full_gym"] },
    { name: "Dumbbell Curl", muscleGroup: "arms", equipment: ["full_gym", "home_basic"] },
    { name: "Triceps Dips", muscleGroup: "arms", equipment: ["full_gym", "home_basic", "bodyweight_only"] },
    { name: "Close-Grip Push-Ups", muscleGroup: "arms", equipment: ["bodyweight_only"] },
    { name: "Overhead Triceps Extension", muscleGroup: "arms", equipment: ["full_gym", "home_basic"] },
  ],
  core: [
    { name: "Hanging Leg Raises", muscleGroup: "core", equipment: ["full_gym", "bodyweight_only"] },
    { name: "Plank", muscleGroup: "core", equipment: ["full_gym", "home_basic", "bodyweight_only"] },
    { name: "Cable Woodchoppers", muscleGroup: "core", equipment: ["full_gym"] },
    { name: "Bicycle Crunches", muscleGroup: "core", equipment: ["full_gym", "home_basic", "bodyweight_only"] },
  ],
  cardio: [
    { name: "Incline Treadmill Walk / Jog", muscleGroup: "cardio", equipment: ["full_gym"] },
    { name: "Jump Rope Intervals", muscleGroup: "cardio", equipment: ["home_basic", "bodyweight_only", "full_gym"] },
    { name: "Rowing Machine Intervals", muscleGroup: "cardio", equipment: ["full_gym"] },
    { name: "Burpees", muscleGroup: "cardio", equipment: ["bodyweight_only", "home_basic", "full_gym"] },
  ],
};

function pick(
  pool: ExerciseDef[],
  equipment: Equipment,
  count: number,
  exclude: Set<string>,
  offset = 0
): ExerciseDef[] {
  const eligible = pool.filter((e) => e.equipment.includes(equipment) && !exclude.has(e.name));
  if (eligible.length === 0) return [];
  // Rotate the starting point so repeat occurrences of the same muscle
  // group across the week (e.g. "Upper Body A" vs "Upper Body B") draw
  // different exercises instead of an identical list.
  const rotated = eligible.map((_, i) => eligible[(i + offset) % eligible.length]);
  const chosen = rotated.slice(0, count);
  chosen.forEach((e) => exclude.add(e.name));
  return chosen;
}

function buildSplit(daysPerWeek: number): { label: string; groups: string[] }[] {
  if (daysPerWeek <= 2) {
    return Array.from({ length: daysPerWeek }, () => ({
      label: "Full Body",
      groups: ["legs", "chest", "back", "shoulders", "arms", "core"],
    }));
  }
  if (daysPerWeek === 3) {
    return [
      { label: "Full Body A", groups: ["legs", "chest", "back", "core"] },
      { label: "Full Body B", groups: ["shoulders", "back", "arms", "core"] },
      { label: "Full Body C", groups: ["legs", "chest", "back", "cardio"] },
    ];
  }
  if (daysPerWeek === 4) {
    return [
      { label: "Upper Body A", groups: ["chest", "back", "shoulders", "arms"] },
      { label: "Lower Body A", groups: ["legs", "core"] },
      { label: "Upper Body B", groups: ["back", "chest", "shoulders", "arms"] },
      { label: "Lower Body B", groups: ["legs", "core", "cardio"] },
    ];
  }
  if (daysPerWeek === 5) {
    return [
      { label: "Push (Chest/Shoulders/Triceps)", groups: ["chest", "shoulders", "arms"] },
      { label: "Pull (Back/Biceps)", groups: ["back", "arms"] },
      { label: "Legs", groups: ["legs", "core"] },
      { label: "Upper Body", groups: ["chest", "back", "shoulders"] },
      { label: "Lower Body + Core", groups: ["legs", "core", "cardio"] },
    ];
  }
  // 6-7 days
  const base = [
    { label: "Push (Chest/Shoulders/Triceps)", groups: ["chest", "shoulders", "arms"] },
    { label: "Pull (Back/Biceps)", groups: ["back", "arms"] },
    { label: "Legs", groups: ["legs", "core"] },
    { label: "Push (Volume)", groups: ["chest", "shoulders", "arms"] },
    { label: "Pull (Volume)", groups: ["back", "arms", "core"] },
    { label: "Legs + Conditioning", groups: ["legs", "cardio", "core"] },
  ];
  if (daysPerWeek === 7) base.push({ label: "Active Recovery / Mobility + Cardio", groups: ["cardio", "core"] });
  return base;
}

export function generateRuleBasedPlan(q: Questionnaire): GeneratedPlan {
  const scheme = REP_SCHEMES[q.goal];
  const baseSets = q.experienceLevel === "beginner" ? 3 : q.experienceLevel === "intermediate" ? 4 : 5;
  const sets = Math.max(2, baseSets + scheme.setsBump);
  const exercisesPerGroup = q.experienceLevel === "beginner" ? 1 : 2;

  const split = buildSplit(q.daysPerWeek);
  const groupOffsets = new Map<string, number>();

  const days: GeneratedDay[] = split.map((d, dayIndex) => {
    const used = new Set<string>();
    const exercises: GeneratedExercise[] = [];
    let order = 0;
    for (const group of d.groups) {
      const pool = LIBRARY[group] ?? [];
      const perGroup = group === "cardio" || group === "core" ? 1 : exercisesPerGroup;
      const offset = groupOffsets.get(group) ?? 0;
      const picked = pick(pool, q.equipment, perGroup, used, offset);
      groupOffsets.set(group, offset + picked.length);
      for (const ex of picked) {
        exercises.push({
          name: ex.name,
          muscleGroup: ex.muscleGroup,
          sets: group === "cardio" ? 1 : sets,
          reps: group === "cardio" ? "15-20 min" : scheme.reps,
          restSeconds: scheme.rest,
          order: order++,
        });
      }
    }
    return { dayOfWeek: dayIndex, label: d.label, order: dayIndex, exercises };
  });

  const goalLabel = q.goal.replace(/_/g, " ");
  const title = `${q.daysPerWeek}-Day ${capitalize(goalLabel)} Plan`;
  const description = `Personalized ${goalLabel} program for a ${q.experienceLevel} lifter, built around ${q.equipment.replace(
    /_/g,
    " "
  )} equipment, training ${q.daysPerWeek}x per week.`;

  return {
    title,
    description,
    goal: q.goal,
    daysPerWeek: q.daysPerWeek,
    difficulty: q.experienceLevel,
    days,
    aiNotes:
      "Generated with a rule-based training algorithm. Add an ANTHROPIC_API_KEY on the server to enable fully LLM-generated, more nuanced plans.",
    source: "rule_based",
  };
}

function capitalize(s: string): string {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}

const ANTHROPIC_MODEL = "claude-sonnet-5";

export async function generatePlanWithAnthropic(q: Questionnaire): Promise<GeneratedPlan> {
  const system = `You are an expert certified strength & conditioning coach. You design safe, effective, personalized weekly workout plans.
Always respond with ONLY valid JSON matching this exact TypeScript shape, no markdown fences, no extra commentary:
{
  "title": string,
  "description": string,
  "difficulty": "beginner" | "intermediate" | "advanced",
  "aiNotes": string, // 1-3 sentences of coaching guidance, including a safety note if relevant to their profile
  "days": Array<{
    "dayOfWeek": number, // 0-6, spread evenly starting at 0
    "label": string, // e.g. "Push Day", "Legs"
    "order": number,
    "exercises": Array<{
      "name": string,
      "muscleGroup": string,
      "sets": number,
      "reps": string, // e.g. "8-12" or "15-20 min" for cardio
      "restSeconds": number,
      "notes"?: string,
      "order": number
    }>
  }>
}`;

  const user = `Build a workout plan for this person:
- Goal: ${q.goal}
- Age: ${q.age}
- Sex: ${q.sex}
- Weight: ${q.weightKg} kg
- Height: ${q.heightCm ?? "unspecified"} cm
- Experience level: ${q.experienceLevel}
- Activity level: ${q.activityLevel}
- Available equipment: ${q.equipment}
- Training days per week: ${q.daysPerWeek}
- Injuries / notes: ${q.injuriesOrNotes ?? "none"}

Design exactly ${q.daysPerWeek} training days appropriate for their goal and equipment. Keep exercises realistic and available given their equipment access.`;

  const response = await axios.post(
    "https://api.anthropic.com/v1/messages",
    {
      model: ANTHROPIC_MODEL,
      max_tokens: 4096,
      system,
      messages: [{ role: "user", content: user }],
    },
    {
      headers: {
        "x-api-key": env.anthropicApiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      timeout: 30000,
    }
  );

  const textBlock = response.data?.content?.find((c: any) => c.type === "text");
  if (!textBlock?.text) throw new Error("No text content returned from Anthropic API");

  const jsonText = extractJson(textBlock.text);
  const parsed = JSON.parse(jsonText);

  return {
    title: parsed.title,
    description: parsed.description,
    goal: q.goal,
    daysPerWeek: q.daysPerWeek,
    difficulty: parsed.difficulty ?? q.experienceLevel,
    days: parsed.days,
    aiNotes: parsed.aiNotes,
    source: "anthropic",
  };
}

function extractJson(text: string): string {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) return fenced[1].trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start >= 0 && end > start) return trimmed.slice(start, end + 1);
  return trimmed;
}

export async function generatePlan(q: Questionnaire): Promise<GeneratedPlan> {
  if (env.anthropicApiKey) {
    try {
      return await generatePlanWithAnthropic(q);
    } catch (err) {
      console.error("Anthropic plan generation failed, falling back to rule-based generator:", err);
      return generateRuleBasedPlan(q);
    }
  }
  return generateRuleBasedPlan(q);
}
