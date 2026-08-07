import Anthropic from '@anthropic-ai/sdk';
import { env } from '../config/env';
import { AiWorkoutInput, GeneratedPlan } from './aiWorkout.types';
import { generateRuleBasedPlan } from './ruleBasedGenerator';

const MODEL = process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-5';

const PLAN_TOOL = {
  name: 'return_workout_plan',
  description: 'Return a structured weekly workout plan.',
  input_schema: {
    type: 'object' as const,
    properties: {
      name: { type: 'string' },
      description: { type: 'string' },
      days: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            exercises: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  sets: { type: 'integer' },
                  reps: { type: 'string' },
                  restSeconds: { type: ['integer', 'null'] },
                  notes: { type: ['string', 'null'] },
                },
                required: ['name', 'sets', 'reps'],
              },
            },
          },
          required: ['name', 'exercises'],
        },
      },
    },
    required: ['name', 'description', 'days'],
  },
};

function buildPrompt(input: AiWorkoutInput): string {
  const lines = [
    `Goal: ${input.goal}`,
    `Experience level: ${input.experienceLevel}`,
    `Training days per week: ${input.daysPerWeek}`,
    `Available equipment: ${input.equipment.join(', ') || 'bodyweight only'}`,
  ];
  if (input.injuries) lines.push(`Injuries / limitations to work around: ${input.injuries}`);
  if (input.age) lines.push(`Age: ${input.age}`);
  if (input.weightKg) lines.push(`Weight: ${input.weightKg} kg`);
  if (input.heightCm) lines.push(`Height: ${input.heightCm} cm`);
  if (input.gender) lines.push(`Gender: ${input.gender}`);

  return `You are an expert certified strength and conditioning coach. Design a safe, effective, personalized weekly workout plan for this client:\n\n${lines.join('\n')}\n\nCreate exactly ${input.daysPerWeek} training day(s), each with 4-7 exercises appropriate for their experience level and equipment. Pick sets/reps/rest that fit their stated goal. Avoid any exercise that would aggravate the stated injuries or limitations. Call the return_workout_plan tool with the full plan — do not respond in plain text.`;
}

export async function generateWorkoutPlan(input: AiWorkoutInput): Promise<{ plan: GeneratedPlan; source: 'ai' | 'rule_based' }> {
  if (!env.anthropicApiKey) {
    return { plan: generateRuleBasedPlan(input), source: 'rule_based' };
  }

  try {
    const client = new Anthropic({ apiKey: env.anthropicApiKey });
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 2048,
      tools: [PLAN_TOOL],
      tool_choice: { type: 'tool', name: 'return_workout_plan' },
      messages: [{ role: 'user', content: buildPrompt(input) }],
    });

    const toolUse = response.content.find((block) => block.type === 'tool_use');
    if (!toolUse || toolUse.type !== 'tool_use') {
      throw new Error('Model did not return a structured plan');
    }

    const plan = toolUse.input as GeneratedPlan;
    if (!plan?.days?.length) throw new Error('Model returned an empty plan');
    return { plan, source: 'ai' };
  } catch (err) {
    console.error('AI workout generation failed, falling back to rule-based generator:', err);
    return { plan: generateRuleBasedPlan(input), source: 'rule_based' };
  }
}
