const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    sets: { type: Number, default: 3 },
    reps: { type: String, default: '10' }, // string to allow ranges like "8-12" or "AMRAP"
    restSeconds: { type: Number, default: 60 },
    weightSuggestionKg: { type: Number },
    notes: { type: String, default: '' },
    muscleGroup: { type: String, default: '' },
  },
  { _id: false }
);

const dayPlanSchema = new mongoose.Schema(
  {
    day: { type: String, required: true }, // e.g. "Monday" or "Day 1"
    focus: { type: String, default: '' }, // e.g. "Push", "Legs", "Cardio"
    exercises: [exerciseSchema],
  },
  { _id: false }
);

const workoutPlanSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', default: null },
    sharedWith: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isPublicToGroup: { type: Boolean, default: false },
    goal: { type: String, default: 'general_fitness' },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    days: [dayPlanSchema],
    isAIGenerated: { type: Boolean, default: false },
    aiSourceAnswers: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

workoutPlanSchema.index({ createdBy: 1 });
workoutPlanSchema.index({ group: 1 });

module.exports = mongoose.model('WorkoutPlan', workoutPlanSchema);
