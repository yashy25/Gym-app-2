const { generateWorkoutPlan } = require('../services/aiWorkoutGenerator');

const ACTIVITY_MULTIPLIER = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const GOAL_ADJUSTMENT = {
  lose_weight: -0.2,
  build_muscle: 0.1,
  strength: 0.05,
  improve_endurance: 0,
  general_fitness: 0,
};

function estimateNutrition(answers) {
  const { age, weightKg, heightCm, gender, activityLevel, fitnessGoal } = answers;
  if (!age || !weightKg || !heightCm) return null;

  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const bmr = gender === 'male' ? base + 5 : gender === 'female' ? base - 161 : base - 78;
  const tdee = bmr * (ACTIVITY_MULTIPLIER[activityLevel] || 1.375);
  const adjustment = GOAL_ADJUSTMENT[fitnessGoal] || 0;
  const targetCalories = Math.round(tdee * (1 + adjustment));

  const proteinPerKg = fitnessGoal === 'build_muscle' || fitnessGoal === 'strength' ? 2 : 1.6;

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    targetCalories,
    macros: {
      proteinG: Math.round(weightKg * proteinPerKg),
      fatsG: Math.round((targetCalories * 0.25) / 9),
      carbsG: Math.round((targetCalories - Math.round(weightKg * proteinPerKg) * 4 - Math.round((targetCalories * 0.25) / 9) * 9) / 4),
    },
  };
}

async function generatePlan(req, res) {
  const answers = {
    age: req.body.age ?? req.user.age,
    weightKg: req.body.weightKg ?? req.user.weightKg,
    heightCm: req.body.heightCm ?? req.user.heightCm,
    gender: req.body.gender ?? req.user.gender,
    fitnessGoal: req.body.fitnessGoal ?? req.user.fitnessGoal,
    experienceLevel: req.body.experienceLevel ?? req.user.experienceLevel,
    activityLevel: req.body.activityLevel ?? req.user.activityLevel,
    daysPerWeek: req.body.daysPerWeek ?? req.user.daysPerWeek,
    equipment: req.body.equipment ?? req.user.equipment,
    injuries: req.body.injuries ?? req.user.injuries,
  };

  if (!answers.daysPerWeek || !answers.fitnessGoal) {
    return res.status(400).json({ message: 'daysPerWeek and fitnessGoal are required' });
  }

  const plan = await generateWorkoutPlan(answers);
  const nutrition = estimateNutrition(answers);

  res.json({ plan, nutrition });
}

module.exports = { generatePlan, estimateNutrition };
