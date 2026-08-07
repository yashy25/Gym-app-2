const { EXERCISES, pickForEquipment } = require('./exerciseLibrary');

// --- Rep/set/rest schemes per goal & experience -----------------------------------------------
const GOAL_SCHEMES = {
  lose_weight: { sets: 3, reps: '12-15', restSeconds: 45, cardioFinisher: true },
  build_muscle: { sets: 4, reps: '8-12', restSeconds: 75, cardioFinisher: false },
  strength: { sets: 5, reps: '4-6', restSeconds: 120, cardioFinisher: false },
  improve_endurance: { sets: 3, reps: '15-20', restSeconds: 30, cardioFinisher: true },
  general_fitness: { sets: 3, reps: '10-12', restSeconds: 60, cardioFinisher: true },
};

const EXPERIENCE_MULTIPLIER = {
  beginner: { setsDelta: -1, exercisesPerDay: 4 },
  intermediate: { setsDelta: 0, exercisesPerDay: 5 },
  advanced: { setsDelta: 1, exercisesPerDay: 6 },
};

// --- Weekly splits keyed by days-per-week -----------------------------------------------------
const SPLITS = {
  1: ['Full Body'],
  2: ['Full Body A', 'Full Body B'],
  3: ['Full Body A', 'Full Body B', 'Full Body C'],
  4: ['Upper Body', 'Lower Body', 'Upper Body', 'Lower Body'],
  5: ['Push', 'Pull', 'Legs', 'Upper Body', 'Lower Body'],
  6: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs'],
  7: ['Push', 'Pull', 'Legs', 'Upper Body', 'Lower Body', 'Full Body', 'Active Recovery'],
};

const FOCUS_MUSCLE_MAP = {
  'Full Body': ['chest', 'back', 'legs', 'shoulders', 'core'],
  'Full Body A': ['chest', 'back', 'legs', 'core'],
  'Full Body B': ['shoulders', 'arms', 'legs', 'core'],
  'Full Body C': ['chest', 'back', 'legs', 'shoulders'],
  'Upper Body': ['chest', 'back', 'shoulders', 'arms'],
  'Lower Body': ['legs', 'core'],
  Push: ['chest', 'shoulders', 'arms'],
  Pull: ['back', 'arms'],
  Legs: ['legs', 'core'],
  'Active Recovery': ['core', 'cardio'],
};

function buildDay(dayLabel, focus, answers, scheme) {
  const experience = EXPERIENCE_MULTIPLIER[answers.experienceLevel] || EXPERIENCE_MULTIPLIER.beginner;
  const muscles = FOCUS_MUSCLE_MAP[focus] || ['chest', 'back', 'legs'];
  const perMuscle = Math.max(1, Math.round(experience.exercisesPerDay / muscles.length));

  let exercises = [];
  muscles.forEach((muscle) => {
    const picked = pickForEquipment(EXERCISES[muscle], answers.equipment, perMuscle);
    picked.forEach((ex) => {
      exercises.push({
        name: ex.name,
        muscleGroup: ex.muscleGroup,
        sets: Math.max(2, scheme.sets + experience.setsDelta),
        reps: scheme.reps,
        restSeconds: scheme.restSeconds,
        notes: '',
      });
    });
  });

  exercises = exercises.slice(0, experience.exercisesPerDay);

  if (scheme.cardioFinisher && focus !== 'Active Recovery') {
    const [cardio] = pickForEquipment(EXERCISES.cardio, answers.equipment, 1);
    if (cardio) {
      exercises.push({
        name: cardio.name,
        muscleGroup: 'Cardio',
        sets: 1,
        reps: '10-15 min',
        restSeconds: 0,
        notes: 'Finisher — keep heart rate elevated',
      });
    }
  }

  if (focus === 'Active Recovery') {
    exercises = [
      { name: 'Light Walk or Cycle', muscleGroup: 'Cardio', sets: 1, reps: '20-30 min', restSeconds: 0, notes: 'Keep intensity low (Zone 2)' },
      { name: 'Full Body Stretching', muscleGroup: 'Mobility', sets: 1, reps: '10 min', restSeconds: 0, notes: '' },
    ];
  }

  return { day: dayLabel, focus, exercises };
}

function ruleBasedPlan(answers) {
  const days = Math.min(7, Math.max(1, Number(answers.daysPerWeek) || 3));
  const split = SPLITS[days];
  const scheme = GOAL_SCHEMES[answers.fitnessGoal] || GOAL_SCHEMES.general_fitness;

  const dayLabels = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];
  const planDays = split.map((focus, i) => buildDay(dayLabels[i], focus, answers, scheme));

  return {
    title: `${days}-Day ${labelForGoal(answers.fitnessGoal)} Plan`,
    description: `AI-generated ${answers.experienceLevel || 'beginner'} plan tailored to ${
      answers.equipment && answers.equipment.length ? answers.equipment.join(', ') : 'bodyweight'
    } equipment.${answers.injuries ? ` Adjusted with awareness of: ${answers.injuries}.` : ''}`,
    goal: answers.fitnessGoal || 'general_fitness',
    difficulty: answers.experienceLevel || 'beginner',
    days: planDays,
    isAIGenerated: true,
    aiSourceAnswers: answers,
  };
}

function labelForGoal(goal) {
  const map = {
    lose_weight: 'Fat Loss',
    build_muscle: 'Muscle Building',
    strength: 'Strength',
    improve_endurance: 'Endurance',
    general_fitness: 'General Fitness',
  };
  return map[goal] || 'General Fitness';
}

// --- Optional LLM-backed generation (used when ANTHROPIC_API_KEY is set) -----------------------
async function llmPlan(answers) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;

  const prompt = `You are a certified personal trainer. Design a ${answers.daysPerWeek}-day-per-week workout plan as strict JSON (no markdown, no prose) matching this TypeScript shape:
{
  "title": string,
  "description": string,
  "goal": string,
  "difficulty": "beginner" | "intermediate" | "advanced",
  "days": [{ "day": string, "focus": string, "exercises": [{ "name": string, "muscleGroup": string, "sets": number, "reps": string, "restSeconds": number, "notes": string }] }]
}
Client profile: age ${answers.age}, weight ${answers.weightKg}kg, height ${answers.heightCm}cm, gender ${answers.gender}, goal ${answers.fitnessGoal}, experience ${answers.experienceLevel}, available equipment: ${(answers.equipment || []).join(', ') || 'bodyweight only'}, injuries/limitations: ${answers.injuries || 'none'}.
Only use exercises that fit the available equipment. Return ONLY the JSON object.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5',
        max_tokens: 2048,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      console.error('[ai] Anthropic API error:', response.status, await response.text());
      return null;
    }

    const data = await response.json();
    const text = data.content && data.content[0] && data.content[0].text;
    if (!text) return null;

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;

    const parsed = JSON.parse(jsonMatch[0]);
    if (!parsed.days || !Array.isArray(parsed.days)) return null;

    return { ...parsed, isAIGenerated: true, aiSourceAnswers: answers };
  } catch (err) {
    console.error('[ai] Failed to generate plan via Anthropic API, falling back to rule-based plan:', err.message);
    return null;
  }
}

async function generateWorkoutPlan(answers) {
  const llmResult = await llmPlan(answers);
  if (llmResult) return llmResult;
  return ruleBasedPlan(answers);
}

module.exports = { generateWorkoutPlan, ruleBasedPlan };
