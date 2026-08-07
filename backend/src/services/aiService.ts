import Anthropic from "@anthropic-ai/sdk";
import { env } from "../config/env";

export interface QuestionnaireInput {
  goal: string;
  experienceLevel: string;
  age: number;
  sex: string;
  weightKg: number;
  heightCm: number;
  daysPerWeek: number;
  equipment: string;
  injuries?: string;
  notes?: string;
}

export interface GeneratedExercise {
  name: string;
  muscleGroup?: string;
  sets: number;
  reps: string;
  restSeconds?: number;
  notes?: string;
}

export interface GeneratedDay {
  name: string;
  exercises: GeneratedExercise[];
}

export interface GeneratedPlan {
  name: string;
  description: string;
  days: GeneratedDay[];
}

const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5";

const client = env.anthropicApiKey ? new Anthropic({ apiKey: env.anthropicApiKey }) : null;

function buildPrompt(input: QuestionnaireInput): string {
  return `You are an expert certified strength & conditioning coach designing a personalized gym workout plan.

Client profile:
- Goal: ${input.goal}
- Experience level: ${input.experienceLevel}
- Age: ${input.age}
- Sex: ${input.sex}
- Weight: ${input.weightKg} kg
- Height: ${input.heightCm} cm
- Available days per week to train: ${input.daysPerWeek}
- Available equipment: ${input.equipment}
- Injuries / limitations: ${input.injuries || "none reported"}
- Additional notes: ${input.notes || "none"}

Design a safe, effective, and balanced workout plan split across exactly ${input.daysPerWeek} training day(s) that best fits the goal and experience level. Respect the injuries/limitations by avoiding or modifying contraindicated movements. Only use equipment that is available.

Respond with ONLY valid JSON (no markdown fences, no commentary) matching exactly this shape:
{
  "name": "string - a short descriptive plan name",
  "description": "string - 1-3 sentences summarizing the plan and why it fits this client",
  "days": [
    {
      "name": "string - e.g. 'Day 1: Upper Body Push'",
      "exercises": [
        {
          "name": "string",
          "muscleGroup": "string",
          "sets": number,
          "reps": "string, e.g. '8-12' or '30s'",
          "restSeconds": number,
          "notes": "string - form cue or modification, optional"
        }
      ]
    }
  ]
}`;
}

function extractJson(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) return fenced[1].trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end !== -1) return text.slice(start, end + 1);
  return text;
}

export async function generateWorkoutPlan(input: QuestionnaireInput): Promise<GeneratedPlan> {
  if (!client) {
    return buildFallbackPlan(input);
  }

  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 4096,
      messages: [{ role: "user", content: buildPrompt(input) }],
    });

    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No text content returned from the AI model");
    }

    const parsed = JSON.parse(extractJson(textBlock.text)) as GeneratedPlan;
    if (!parsed.days?.length) {
      throw new Error("AI response did not include any workout days");
    }
    return parsed;
  } catch (err) {
    console.error("AI plan generation failed, falling back to rule-based plan:", err);
    return buildFallbackPlan(input);
  }
}

// Deterministic fallback used when no ANTHROPIC_API_KEY is configured, or if
// the AI call fails, so the feature still works out of the box.
function buildFallbackPlan(input: QuestionnaireInput): GeneratedPlan {
  const templates: Record<string, GeneratedDay[]> = {
    full: [
      {
        name: "Day 1: Full Body Strength",
        exercises: [
          { name: "Squat", muscleGroup: "Legs", sets: 4, reps: "6-10", restSeconds: 90 },
          { name: "Bench Press", muscleGroup: "Chest", sets: 4, reps: "6-10", restSeconds: 90 },
          { name: "Bent-Over Row", muscleGroup: "Back", sets: 3, reps: "8-12", restSeconds: 75 },
          { name: "Plank", muscleGroup: "Core", sets: 3, reps: "30-45s", restSeconds: 45 },
        ],
      },
      {
        name: "Day 2: Full Body Hypertrophy",
        exercises: [
          { name: "Deadlift", muscleGroup: "Posterior Chain", sets: 3, reps: "5-8", restSeconds: 120 },
          { name: "Overhead Press", muscleGroup: "Shoulders", sets: 3, reps: "8-12", restSeconds: 75 },
          { name: "Lat Pulldown", muscleGroup: "Back", sets: 3, reps: "10-12", restSeconds: 60 },
          { name: "Walking Lunge", muscleGroup: "Legs", sets: 3, reps: "10 per leg", restSeconds: 60 },
        ],
      },
      {
        name: "Day 3: Conditioning & Accessories",
        exercises: [
          { name: "Goblet Squat", muscleGroup: "Legs", sets: 3, reps: "12-15", restSeconds: 60 },
          { name: "Push-Up", muscleGroup: "Chest", sets: 3, reps: "12-20", restSeconds: 45 },
          { name: "Dumbbell Row", muscleGroup: "Back", sets: 3, reps: "10-12", restSeconds: 60 },
          { name: "Bike or Row Intervals", muscleGroup: "Cardio", sets: 6, reps: "1 min on / 1 min off", restSeconds: 0 },
        ],
      },
    ],
    push: [
      { name: "Day 1: Push", exercises: [
        { name: "Bench Press", muscleGroup: "Chest", sets: 4, reps: "6-10", restSeconds: 90 },
        { name: "Overhead Press", muscleGroup: "Shoulders", sets: 3, reps: "8-12", restSeconds: 75 },
        { name: "Incline Dumbbell Press", muscleGroup: "Chest", sets: 3, reps: "10-12", restSeconds: 60 },
        { name: "Triceps Pushdown", muscleGroup: "Triceps", sets: 3, reps: "12-15", restSeconds: 45 },
      ]},
      { name: "Day 2: Pull", exercises: [
        { name: "Deadlift", muscleGroup: "Back", sets: 3, reps: "5-8", restSeconds: 120 },
        { name: "Pull-Up / Lat Pulldown", muscleGroup: "Back", sets: 4, reps: "6-12", restSeconds: 75 },
        { name: "Seated Cable Row", muscleGroup: "Back", sets: 3, reps: "10-12", restSeconds: 60 },
        { name: "Biceps Curl", muscleGroup: "Biceps", sets: 3, reps: "12-15", restSeconds: 45 },
      ]},
      { name: "Day 3: Legs", exercises: [
        { name: "Squat", muscleGroup: "Legs", sets: 4, reps: "6-10", restSeconds: 90 },
        { name: "Romanian Deadlift", muscleGroup: "Hamstrings", sets: 3, reps: "8-12", restSeconds: 75 },
        { name: "Leg Press", muscleGroup: "Legs", sets: 3, reps: "10-15", restSeconds: 75 },
        { name: "Standing Calf Raise", muscleGroup: "Calves", sets: 4, reps: "12-20", restSeconds: 45 },
      ]},
    ],
  };

  const usePushPullLegs = input.daysPerWeek >= 5;
  const base = usePushPullLegs ? templates.push : templates.full;
  const days = Array.from({ length: Math.max(1, Math.min(6, input.daysPerWeek)) }, (_, i) => base[i % base.length]);

  return {
    name: `${input.goal.replace(/_/g, " ").toLowerCase()} plan (${input.daysPerWeek}x/week)`
      .replace(/^./, (c) => c.toUpperCase()),
    description: `A ${input.experienceLevel.toLowerCase()} friendly plan generated for a ${input.age}-year-old aiming to ${input.goal
      .replace(/_/g, " ")
      .toLowerCase()}, using ${input.equipment}. Generated without a connected AI model — connect ANTHROPIC_API_KEY for fully personalized plans.`,
    days,
  };
}
