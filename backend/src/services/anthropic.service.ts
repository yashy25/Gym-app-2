import Anthropic from "@anthropic-ai/sdk";
import { env } from "../config/env";
import { badRequest } from "../utils/httpError";

const client = env.anthropicApiKey ? new Anthropic({ apiKey: env.anthropicApiKey }) : null;

export interface AiWorkoutRequest {
  age: number;
  sex: string;
  weightKg: number;
  heightCm: number;
  fitnessGoal: string;
  experienceLevel: string;
  activityLevel: string;
  daysPerWeek: number;
  equipmentAccess: string;
  injuriesOrLimitations?: string;
  sessionLengthMinutes?: number;
}

export interface AiGeneratedExercise {
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
  notes?: string;
}

export interface AiGeneratedDay {
  name: string;
  exercises: AiGeneratedExercise[];
}

export interface AiGeneratedPlan {
  planName: string;
  summary: string;
  days: AiGeneratedDay[];
}

const WORKOUT_PLAN_SCHEMA = {
  type: "object",
  properties: {
    planName: { type: "string" },
    summary: { type: "string" },
    days: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          exercises: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                sets: { type: "integer" },
                reps: { type: "string" },
                restSeconds: { type: "integer" },
                notes: { type: "string" },
              },
              required: ["name", "sets", "reps", "restSeconds"],
              additionalProperties: false,
            },
          },
        },
        required: ["name", "exercises"],
        additionalProperties: false,
      },
    },
  },
  required: ["planName", "summary", "days"],
  additionalProperties: false,
} as const;

export async function generateWorkoutPlan(input: AiWorkoutRequest): Promise<AiGeneratedPlan> {
  if (!client) {
    throw badRequest(
      "AI workout generation is not configured. Set ANTHROPIC_API_KEY on the server."
    );
  }

  const prompt = `Create a personalized ${input.daysPerWeek}-day-per-week workout plan for a client with these attributes:
- Age: ${input.age}
- Sex: ${input.sex}
- Weight: ${input.weightKg} kg
- Height: ${input.heightCm} cm
- Fitness goal: ${input.fitnessGoal}
- Experience level: ${input.experienceLevel}
- Activity level: ${input.activityLevel}
- Equipment access: ${input.equipmentAccess}
- Session length target: ${input.sessionLengthMinutes ?? 60} minutes
${input.injuriesOrLimitations ? `- Injuries/limitations to account for: ${input.injuriesOrLimitations}` : ""}

Design a safe, effective, and balanced program appropriate for this person's experience level and goal. Distribute muscle groups sensibly across the days (e.g. push/pull/legs, upper/lower, or full body depending on days per week). Include warmup-appropriate rest periods and realistic set/rep schemes for the stated goal. Keep exercise names standard and recognizable.`;

  const message = await client.messages.create({
    model: "claude-opus-5",
    max_tokens: 4096,
    output_config: {
      format: {
        type: "json_schema",
        schema: WORKOUT_PLAN_SCHEMA,
      },
    },
    messages: [{ role: "user", content: prompt }],
  });

  const textBlock = message.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw badRequest("AI did not return a workout plan. Please try again.");
  }

  return JSON.parse(textBlock.text) as AiGeneratedPlan;
}
