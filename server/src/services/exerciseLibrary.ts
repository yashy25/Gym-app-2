export interface LibraryExercise {
  name: string;
  tags: string[]; // e.g. push, pull, legs, core, cardio
  equipment: 'bodyweight' | 'dumbbell' | 'barbell' | 'machine' | 'cardio';
  avoidIf?: string[]; // injury keywords this exercise should be skipped for
}

export const EXERCISE_LIBRARY: LibraryExercise[] = [
  // Push
  { name: 'Barbell Bench Press', tags: ['push', 'chest'], equipment: 'barbell', avoidIf: ['shoulder', 'wrist'] },
  { name: 'Dumbbell Shoulder Press', tags: ['push', 'shoulders'], equipment: 'dumbbell', avoidIf: ['shoulder'] },
  { name: 'Push-Ups', tags: ['push', 'chest'], equipment: 'bodyweight', avoidIf: ['wrist', 'shoulder'] },
  { name: 'Incline Dumbbell Press', tags: ['push', 'chest'], equipment: 'dumbbell', avoidIf: ['shoulder'] },
  { name: 'Triceps Dip', tags: ['push', 'triceps'], equipment: 'bodyweight', avoidIf: ['shoulder', 'elbow'] },
  { name: 'Cable Triceps Pushdown', tags: ['push', 'triceps'], equipment: 'machine', avoidIf: ['elbow'] },
  { name: 'Machine Chest Press', tags: ['push', 'chest'], equipment: 'machine', avoidIf: ['shoulder'] },

  // Pull
  { name: 'Pull-Ups', tags: ['pull', 'back'], equipment: 'bodyweight', avoidIf: ['shoulder', 'elbow'] },
  { name: 'Bent-Over Barbell Row', tags: ['pull', 'back'], equipment: 'barbell', avoidIf: ['back', 'lower back'] },
  { name: 'Lat Pulldown', tags: ['pull', 'back'], equipment: 'machine', avoidIf: ['shoulder'] },
  { name: 'Dumbbell Row', tags: ['pull', 'back'], equipment: 'dumbbell', avoidIf: ['back'] },
  { name: 'Seated Cable Row', tags: ['pull', 'back'], equipment: 'machine', avoidIf: ['back'] },
  { name: 'Dumbbell Bicep Curl', tags: ['pull', 'biceps'], equipment: 'dumbbell', avoidIf: ['elbow'] },
  { name: 'Face Pull', tags: ['pull', 'shoulders'], equipment: 'machine' },

  // Legs
  { name: 'Barbell Back Squat', tags: ['legs'], equipment: 'barbell', avoidIf: ['knee', 'back', 'lower back'] },
  { name: 'Goblet Squat', tags: ['legs'], equipment: 'dumbbell', avoidIf: ['knee'] },
  { name: 'Romanian Deadlift', tags: ['legs', 'hamstrings'], equipment: 'barbell', avoidIf: ['back', 'lower back', 'hamstring'] },
  { name: 'Walking Lunges', tags: ['legs'], equipment: 'dumbbell', avoidIf: ['knee'] },
  { name: 'Leg Press', tags: ['legs'], equipment: 'machine', avoidIf: ['knee'] },
  { name: 'Leg Curl', tags: ['legs', 'hamstrings'], equipment: 'machine', avoidIf: ['knee'] },
  { name: 'Bodyweight Squat', tags: ['legs'], equipment: 'bodyweight', avoidIf: ['knee'] },
  { name: 'Calf Raise', tags: ['legs', 'calves'], equipment: 'dumbbell' },
  { name: 'Hip Thrust', tags: ['legs', 'glutes'], equipment: 'barbell', avoidIf: ['back'] },

  // Core
  { name: 'Plank', tags: ['core'], equipment: 'bodyweight', avoidIf: ['wrist'] },
  { name: 'Hanging Knee Raise', tags: ['core'], equipment: 'bodyweight', avoidIf: ['shoulder'] },
  { name: 'Cable Crunch', tags: ['core'], equipment: 'machine', avoidIf: ['back'] },
  { name: 'Russian Twist', tags: ['core'], equipment: 'bodyweight', avoidIf: ['back'] },
  { name: 'Dead Bug', tags: ['core'], equipment: 'bodyweight' },

  // Cardio
  { name: 'Treadmill Incline Walk', tags: ['cardio'], equipment: 'cardio', avoidIf: ['knee'] },
  { name: 'Rowing Machine', tags: ['cardio'], equipment: 'cardio', avoidIf: ['back'] },
  { name: 'Stationary Bike Intervals', tags: ['cardio'], equipment: 'cardio', avoidIf: ['knee'] },
  { name: 'Jump Rope', tags: ['cardio'], equipment: 'bodyweight', avoidIf: ['knee', 'ankle'] },
];
