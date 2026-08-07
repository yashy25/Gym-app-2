import Anthropic from "@anthropic-ai/sdk";
import { prisma } from "../config/prisma";
import { env } from "../config/env";
import { AiIntakeInput, aiGeneratedPlanSchema } from "../utils/validation.ai";
import { chooseSplit, schemeForGoal, exercisesPerMuscleGroup, equipmentToAllowedTags } from "./aiWorkout.rules";

export interface GeneratedDayInput {
  name: string;
  order: number;
  exercises: {
    exerciseId: string;
    order: number;
    sets: number;
    reps: string;
    restSeconds: number;
    notes?: string;
  }[];
}

export interface GeneratedPlan {
  name: string;
  description: string;
  source: "ai" | "rule-based";
  days: GeneratedDayInput[];
}

async function generateRuleBasedPlan(intake: AiIntakeInput): Promise<GeneratedPlan> {
  const split = chooseSplit(intake.daysPerWeek);
  const scheme = schemeForGoal(intake.goal, intake.experienceLevel);
  const allowedEquipment = equipmentToAllowedTags[intake.equipment];
  const perMuscleGroup = exercisesPerMuscleGroup(intake.daysPerWeek);

  const days: GeneratedDayInput[] = [];

  for (let dayIndex = 0; dayIndex < split.length; dayIndex++) {
    const splitDay = split[dayIndex];
    const dayExercises: GeneratedDayInput["exercises"] = [];
    let order = 0;

    for (const muscleGroup of splitDay.muscleGroups) {
      const candidates = await prisma.exercise.findMany({
        where: { muscleGroup, equipment: { in: allowedEquipment } },
        take: perMuscleGroup,
        orderBy: { name: "asc" },
      });

      for (const exercise of candidates) {
        dayExercises.push({
          exerciseId: exercise.id,
          order: order++,
          sets: scheme.sets,
          reps: scheme.reps,
          restSeconds: scheme.restSeconds,
        });
      }
    }

    days.push({ name: splitDay.name, order: dayIndex, exercises: dayExercises });
  }

  const goalLabel = intake.goal.replace(/_/g, " ").toLowerCase();
  const equipmentLabel = intake.equipment.replace(/_/g, " ").toLowerCase();

  return {
    name: `${goalLabel.replace(/^./, (c) => c.toUpperCase())} Plan`,
    description: `A ${intake.daysPerWeek}-day/week plan for a ${intake.experienceLevel.toLowerCase()} training with ${equipmentLabel}, targeting ${goalLabel}.`,
    source: "rule-based",
    days,
  };
}

/** Calls Claude to design a plan constrained to the app's exercise library, then maps results back to exercise ids. */
async function generateAiPlan(intake: AiIntakeInput): Promise<GeneratedPlan | null> {
  if (!env.anthropicApiKey) return null;

  const allowedEquipment = equipmentToAllowedTags[intake.equipment];
  const library = await prisma.exercise.findMany({
    where: { equipment: { in: allowedEquipment } },
    select: { id: true, name: true, muscleGroup: true, equipment: true },
  });
  if (library.length === 0) return null;

  const client = new Anthropic({ apiKey: env.anthropicApiKey });

  const prompt = `You are an expert certified strength & conditioning coach. Design a personalized workout plan.

Client profile:
- Goal: ${intake.goal}
- Experience level: ${intake.experienceLevel}
- Age: ${intake.age}
- Weight: ${intake.weightKg} kg
- Height: ${intake.heightCm} cm
- Gender: ${intake.gender}
- Training days per week: ${intake.daysPerWeek}
- Available equipment: ${intake.equipment}
${intake.injuries ? `- Injuries / limitations: ${intake.injuries}` : ""}
${intake.notes ? `- Additional notes: ${intake.notes}` : ""}

You MUST only use exercises from this exact library (use the exact "name" field as exerciseName):
${library.map((e) => `- ${e.name} (${e.muscleGroup}, ${e.equipment})`).join("\n")}

Return ONLY valid JSON matching this shape, no prose, no markdown fences:
{
  "planName": string,
  "summary": string (2-3 sentences explaining the plan's rationale),
  "days": [
    {
      "name": string (e.g. "Push Day"),
      "exercises": [
        { "exerciseName": string, "sets": number, "reps": string (e.g. "8-12"), "restSeconds": number, "notes": string (optional, form cue or safety note) }
      ]
    }
  ]
}

The number of items in the "days" array must equal ${intake.daysPerWeek}. Respect the client's injuries/limitations by avoiding contraindicated movements.`;

  const message = await client.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 4096,
    messages: [{ role: "user", content: prompt }],
  });

  const textBlock = message.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") return null;

  let raw: unknown;
  try {
    const jsonMatch = textBlock.text.match(/\{[\s\S]*\}/);
    raw = JSON.parse(jsonMatch ? jsonMatch[0] : textBlock.text);
  } catch {
    return null;
  }

  const parsed = aiGeneratedPlanSchema.safeParse(raw);
  if (!parsed.success) return null;

  const byName = new Map(library.map((e) => [e.name.toLowerCase(), e]));
  const days: GeneratedDayInput[] = [];

  for (let i = 0; i < parsed.data.days.length; i++) {
    const day = parsed.data.days[i];
    const exercises: GeneratedDayInput["exercises"] = [];
    let order = 0;

    for (const ex of day.exercises) {
      const match = byName.get(ex.exerciseName.toLowerCase());
      if (!match) continue; // skip anything hallucinated outside the provided library
      exercises.push({
        exerciseId: match.id,
        order: order++,
        sets: ex.sets,
        reps: ex.reps,
        restSeconds: ex.restSeconds,
        notes: ex.notes,
      });
    }

    if (exercises.length > 0) {
      days.push({ name: day.name, order: i, exercises });
    }
  }

  if (days.length === 0) return null;

  return { name: parsed.data.planName, description: parsed.data.summary, source: "ai", days };
}

export async function generateWorkoutPlan(intake: AiIntakeInput): Promise<GeneratedPlan> {
  try {
    const aiPlan = await generateAiPlan(intake);
    if (aiPlan) return aiPlan;
  } catch (err) {
    console.error("AI plan generation failed, falling back to rule-based generator:", err);
  }
  return generateRuleBasedPlan(intake);
}
