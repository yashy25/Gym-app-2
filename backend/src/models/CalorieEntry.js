const mongoose = require('mongoose');

const calorieEntrySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true, default: Date.now },
    mealType: {
      type: String,
      enum: ['breakfast', 'lunch', 'dinner', 'snack'],
      default: 'snack',
    },
    foodName: { type: String, required: true },
    quantity: { type: String, default: '1 serving' },
    calories: { type: Number, required: true },
    proteinG: { type: Number, default: 0 },
    carbsG: { type: Number, default: 0 },
    fatsG: { type: Number, default: 0 },
  },
  { timestamps: true }
);

calorieEntrySchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('CalorieEntry', calorieEntrySchema);
