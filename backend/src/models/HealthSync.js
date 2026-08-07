const mongoose = require('mongoose');

// Stores per-day data synced from Apple Health (via the Health app's export,
// or a companion iOS Shortcut / native bridge posting to /api/health/sync).
const healthSyncSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true },
    activeCaloriesBurned: { type: Number, default: 0 },
    restingCaloriesBurned: { type: Number, default: 0 },
    steps: { type: Number, default: 0 },
    workoutType: { type: String, default: '' },
    durationMinutes: { type: Number, default: 0 },
    source: { type: String, default: 'apple_health' },
  },
  { timestamps: true }
);

healthSyncSchema.index({ user: 1, date: -1 }, { unique: true });

module.exports = mongoose.model('HealthSync', healthSyncSchema);
