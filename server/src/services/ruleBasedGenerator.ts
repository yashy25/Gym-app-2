import { EXERCISE_LIBRARY, LibraryExercise } from './exerciseLibrary';
import { AiWorkoutInput, GeneratedPlan, GeneratedExercise } from './aiWorkout.types';

const SPLITS: Record<number, string[]> = {
  1: ['Full Body'],
  2: ['Full Body A', 'Full Body B'],
  3: ['Full Body A', 'Full Body B', 'Full Body C'],
  4: ['Upper Body', 'Lower Body', 'Upper Body', 'Lower Body'],
  5: ['Push', 'Pull', 'Legs', 'Upper Body', 'Lower Body'],
  6: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs'],
  7: ['Push', 'Pull', 'Legs', 'Upper Body', 'Lower Body', 'Full Body', 'Active Recovery'],
};

const DAY_TAGS: Record<string, string[]> = {
  'Full Body': ['push', 'pull', 'legs', 'core'],
  'Full Body A': ['push', 'legs', 'core'],
  'Full Body B': ['pull', 'legs', 'core'],
  'Full Body C': ['push', 'pull', 'core'],
  'Upper Body': ['push', 'pull'],
  'Lower Body': ['legs', 'core'],
  Push: ['push'],
  Pull: ['pull'],
  Legs: ['legs'],
  'Active Recovery': ['core', 'cardio'],
};

function goalSetsReps(goal: string): { sets: number; reps: string; restSeconds: number } {
  switch (goal) {
    case 'BUILD_MUSCLE':
      return { sets: 4, reps: '8-12', restSeconds: 90 };
    case 'LOSE_WEIGHT':
      return { sets: 3, reps: '12-15', restSeconds: 45 };
    case 'ENDURANCE':
      return { sets: 3, reps: '15-20', restSeconds: 30 };
    default:
      return { sets: 3, reps: '10-12', restSeconds: 60 };
  }
}

function exercisesPerDay(level: string): number {
  if (level === 'BEGINNER') return 4;
  if (level === 'ADVANCED') return 7;
  return 5;
}

function equipmentAllowed(eq: LibraryExercise['equipment'], available: string[]): boolean {
  if (available.includes('full_gym')) return true;
  if (eq === 'bodyweight') return true;
  return available.includes(eq);
}

function injuryBlocks(ex: LibraryExercise, injuries: string): boolean {
  if (!injuries) return false;
  const lower = injuries.toLowerCase();
  return (ex.avoidIf ?? []).some((keyword) => lower.includes(keyword));
}

export function generateRuleBasedPlan(input: AiWorkoutInput): GeneratedPlan {
  const days = Math.min(Math.max(input.daysPerWeek, 1), 7);
  const split = SPLITS[days];
  const { sets, reps, restSeconds } = goalSetsReps(input.goal);
  const perDay = exercisesPerDay(input.experienceLevel);
  const equipmentList = input.equipment.length ? input.equipment : ['bodyweight'];

  const usedThisWeek = new Set<string>();

  const generatedDays = split.map((dayName) => {
    const tags = DAY_TAGS[dayName] ?? ['push', 'pull', 'legs'];
    const candidates = EXERCISE_LIBRARY.filter(
      (ex) =>
        ex.tags.some((t) => tags.includes(t)) &&
        equipmentAllowed(ex.equipment, equipmentList) &&
        !injuryBlocks(ex, input.injuries ?? ''),
    );

    // Prefer exercises not already used elsewhere in the week, but fall back
    // to reuse if the filtered pool is too small.
    const fresh = candidates.filter((ex) => !usedThisWeek.has(ex.name));
    const pool = fresh.length >= perDay ? fresh : candidates;

    const chosen: LibraryExercise[] = [];
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    for (const ex of shuffled) {
      if (chosen.length >= perDay) break;
      chosen.push(ex);
      usedThisWeek.add(ex.name);
    }

    const exercises: GeneratedExercise[] = chosen.map((ex) => {
      const isCardio = ex.tags.includes('cardio');
      return {
        name: ex.name,
        sets: isCardio ? 1 : sets,
        reps: isCardio ? '15-20 min' : reps,
        restSeconds: isCardio ? null : restSeconds,
        notes: null,
      };
    });

    return { name: dayName, exercises };
  });

  return {
    name: `${formatGoal(input.goal)} Plan — ${days}x/week`,
    description: `Auto-generated ${formatGoal(input.goal).toLowerCase()} plan for a ${input.experienceLevel.toLowerCase()} trainee, ${days} days/week using ${equipmentList.join(', ')} equipment.`,
    days: generatedDays,
  };
}

function formatGoal(goal: string): string {
  return goal
    .toLowerCase()
    .split('_')
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ');
}
