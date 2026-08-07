const mongoose = require('mongoose');

const gymLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true, default: Date.now },
    workoutPlan: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkoutPlan', default: null },
    dayFocus: { type: String, default: '' },
    durationMinutes: { type: Number, default: 60 },
    caloriesBurned: { type: Number, default: 0 },
    caloriesSource: { type: String, enum: ['manual', 'apple_health', 'estimated'], default: 'estimated' },
    notes: { type: String, default: '' },
    group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', default: null },
  },
  { timestamps: true }
);

gymLogSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('GymLog', gymLogSchema);
