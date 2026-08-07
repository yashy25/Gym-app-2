// A hand-curated exercise library used by the rule-based AI workout
// generator. Each exercise lists which equipment it needs so the generator
// can respect what the user actually has access to.
const EXERCISES = {
  chest: [
    { name: 'Barbell Bench Press', equipment: ['barbell', 'bench'], muscleGroup: 'Chest' },
    { name: 'Dumbbell Bench Press', equipment: ['dumbbells', 'bench'], muscleGroup: 'Chest' },
    { name: 'Push-Up', equipment: ['bodyweight'], muscleGroup: 'Chest' },
    { name: 'Incline Dumbbell Press', equipment: ['dumbbells', 'bench'], muscleGroup: 'Chest' },
    { name: 'Cable Chest Fly', equipment: ['cables'], muscleGroup: 'Chest' },
    { name: 'Chest Dip', equipment: ['dip_bars'], muscleGroup: 'Chest' },
  ],
  back: [
    { name: 'Pull-Up', equipment: ['pull_up_bar'], muscleGroup: 'Back' },
    { name: 'Lat Pulldown', equipment: ['cables', 'machines'], muscleGroup: 'Back' },
    { name: 'Bent-Over Barbell Row', equipment: ['barbell'], muscleGroup: 'Back' },
    { name: 'One-Arm Dumbbell Row', equipment: ['dumbbells', 'bench'], muscleGroup: 'Back' },
    { name: 'Seated Cable Row', equipment: ['cables', 'machines'], muscleGroup: 'Back' },
    { name: 'Superman Hold', equipment: ['bodyweight'], muscleGroup: 'Back' },
  ],
  shoulders: [
    { name: 'Overhead Barbell Press', equipment: ['barbell'], muscleGroup: 'Shoulders' },
    { name: 'Dumbbell Shoulder Press', equipment: ['dumbbells'], muscleGroup: 'Shoulders' },
    { name: 'Lateral Raise', equipment: ['dumbbells'], muscleGroup: 'Shoulders' },
    { name: 'Pike Push-Up', equipment: ['bodyweight'], muscleGroup: 'Shoulders' },
    { name: 'Face Pull', equipment: ['cables'], muscleGroup: 'Shoulders' },
  ],
  arms: [
    { name: 'Barbell Curl', equipment: ['barbell'], muscleGroup: 'Biceps' },
    { name: 'Dumbbell Curl', equipment: ['dumbbells'], muscleGroup: 'Biceps' },
    { name: 'Triceps Rope Pushdown', equipment: ['cables'], muscleGroup: 'Triceps' },
    { name: 'Bench Dip', equipment: ['bench', 'bodyweight'], muscleGroup: 'Triceps' },
    { name: 'Diamond Push-Up', equipment: ['bodyweight'], muscleGroup: 'Triceps' },
    { name: 'Hammer Curl', equipment: ['dumbbells'], muscleGroup: 'Biceps' },
  ],
  legs: [
    { name: 'Back Squat', equipment: ['barbell', 'squat_rack'], muscleGroup: 'Legs' },
    { name: 'Goblet Squat', equipment: ['dumbbells'], muscleGroup: 'Legs' },
    { name: 'Bodyweight Squat', equipment: ['bodyweight'], muscleGroup: 'Legs' },
    { name: 'Romanian Deadlift', equipment: ['barbell'], muscleGroup: 'Hamstrings' },
    { name: 'Walking Lunge', equipment: ['dumbbells'], muscleGroup: 'Legs' },
    { name: 'Bodyweight Lunge', equipment: ['bodyweight'], muscleGroup: 'Legs' },
    { name: 'Leg Press', equipment: ['machines'], muscleGroup: 'Legs' },
    { name: 'Leg Curl Machine', equipment: ['machines'], muscleGroup: 'Hamstrings' },
    { name: 'Calf Raise', equipment: ['bodyweight', 'dumbbells'], muscleGroup: 'Calves' },
  ],
  core: [
    { name: 'Plank', equipment: ['bodyweight'], muscleGroup: 'Core' },
    { name: 'Hanging Leg Raise', equipment: ['pull_up_bar'], muscleGroup: 'Core' },
    { name: 'Cable Woodchopper', equipment: ['cables'], muscleGroup: 'Core' },
    { name: 'Bicycle Crunch', equipment: ['bodyweight'], muscleGroup: 'Core' },
    { name: 'Russian Twist', equipment: ['bodyweight', 'dumbbells'], muscleGroup: 'Core' },
    { name: 'Ab Wheel Rollout', equipment: ['ab_wheel'], muscleGroup: 'Core' },
  ],
  cardio: [
    { name: 'Treadmill Intervals', equipment: ['treadmill'], muscleGroup: 'Cardio' },
    { name: 'Rowing Machine', equipment: ['rowing_machine'], muscleGroup: 'Cardio' },
    { name: 'Jump Rope', equipment: ['jump_rope', 'bodyweight'], muscleGroup: 'Cardio' },
    { name: 'Stationary Bike', equipment: ['bike'], muscleGroup: 'Cardio' },
    { name: 'Burpees', equipment: ['bodyweight'], muscleGroup: 'Cardio' },
    { name: 'Mountain Climbers', equipment: ['bodyweight'], muscleGroup: 'Cardio' },
  ],
};

function pickForEquipment(list, equipment, count) {
  const owned = new Set(equipment && equipment.length ? equipment : ['bodyweight']);
  const usable = list.filter((ex) => ex.equipment.some((e) => owned.has(e)));
  const pool = usable.length >= count ? usable : list.filter((ex) => ex.equipment.includes('bodyweight'));
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

module.exports = { EXERCISES, pickForEquipment };
