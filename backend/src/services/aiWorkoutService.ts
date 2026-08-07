import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { env } from "../config/env";
import { ApiError } from "../middleware/errorHandler";

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!env.anthropicApiKey) {
    throw new ApiError(500, "AI workout generation is not configured (missing ANTHROPIC_API_KEY)");
  }
  if (!client) {
    client = new Anthropic({ apiKey: env.anthropicApiKey });
  }
  return client;
}

export interface WorkoutQuestionnaireInput {
  goal: string;
  experience: string;
  daysPerWeek: number;
  sessionLength: number;
  equipment: string;
  injuries?: string;
  age?: number;
  weightKg?: number;
  heightCm?: number;
  sex?: string;
}

const aiExerciseSchema = z.object({
  name: z.string(),
  muscleGroup: z.string().optional().default(""),
  sets: z.number().int().positive(),
  reps: z.string(),
  restSeconds: z.number().int().nonnegative().optional(),
  notes: z.string().optional(),
});

const aiDaySchema = z.object({
  name: z.string(),
  notes: z.string().optional(),
  exercises: z.array(aiExerciseSchema),
});

const aiPlanSchema = z.object({
  planName: z.string(),
  summary: z.string(),
  days: z.array(aiDaySchema),
});

export type AiGeneratedPlan = z.infer<typeof aiPlanSchema>;

function buildPrompt(input: WorkoutQuestionnaireInput): string {
  return `Create a personalized gym workout plan for the following person.

Goal: ${input.goal}
Experience level: ${input.experience}
Training days per week: ${input.daysPerWeek}
Session length: ${input.sessionLength} minutes
Available equipment: ${input.equipment}
${input.injuries ? `Injuries / limitations to work around: ${input.injuries}` : ""}
${input.age ? `Age: ${input.age}` : ""}
${input.weightKg ? `Weight: ${input.weightKg} kg` : ""}
${input.heightCm ? `Height: ${input.heightCm} cm` : ""}
${input.sex ? `Sex: ${input.sex}` : ""}

Design a well-balanced, safe, evidence-based training split appropriate for their
experience level and goal (e.g. push/pull/legs, upper/lower, full body) using
exercises that match their available equipment. Respect any injuries by avoiding
or modifying exercises that could aggravate them. Include compound lifts first in
each day, then accessory work. Keep rep ranges appropriate to the goal (e.g. lower
reps + higher rest for strength, moderate reps for hypertrophy, higher reps/circuits
for endurance or fat loss).

Respond with ONLY valid JSON (no markdown fences, no commentary) matching this
exact shape:
{
  "planName": string,
  "summary": string (2-3 sentences explaining the rationale),
  "days": [
    {
      "name": string (e.g. "Day 1 - Push"),
      "notes": string (optional),
      "exercises": [
        {
          "name": string,
          "muscleGroup": string,
          "sets": number,
          "reps": string (e.g. "8-10" or "AMRAP"),
          "restSeconds": number,
          "notes": string (optional, e.g. form cues)
        }
      ]
    }
  ]
}
The number of "days" entries must equal the requested training days per week.`;
}

export async function generateWorkoutPlan(input: WorkoutQuestionnaireInput): Promise<AiGeneratedPlan> {
  const anthropic = getClient();

  const message = await anthropic.messages.create({
    model: env.anthropicModel,
    max_tokens: 4096,
    messages: [{ role: "user", content: buildPrompt(input) }],
  });

  const textBlock = message.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new ApiError(502, "AI response did not contain any text content");
  }

  let jsonText = textBlock.text.trim();
  // Defensively strip markdown code fences if the model adds them anyway.
  jsonText = jsonText.replace(/^```(json)?/i, "").replace(/```$/i, "").trim();

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(jsonText);
  } catch {
    throw new ApiError(502, "AI response was not valid JSON");
  }

  const result = aiPlanSchema.safeParse(parsedJson);
  if (!result.success) {
    throw new ApiError(502, "AI response did not match the expected workout plan shape");
  }

  return result.data;
}
