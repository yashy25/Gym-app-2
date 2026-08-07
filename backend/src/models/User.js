const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, minlength: 8, select: false },
    googleId: { type: String, select: false },
    avatarUrl: { type: String, default: '' },
    authProvider: { type: String, enum: ['local', 'google'], default: 'local' },

    // Profile / fitness data used by the AI generator & calorie tracker
    age: { type: Number, min: 10, max: 100 },
    weightKg: { type: Number, min: 20, max: 400 },
    heightCm: { type: Number, min: 100, max: 250 },
    gender: { type: String, enum: ['male', 'female', 'other', 'prefer_not_to_say'], default: 'prefer_not_to_say' },
    fitnessGoal: {
      type: String,
      enum: ['lose_weight', 'build_muscle', 'improve_endurance', 'general_fitness', 'strength'],
      default: 'general_fitness',
    },
    experienceLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    activityLevel: {
      type: String,
      enum: ['sedentary', 'light', 'moderate', 'active', 'very_active'],
      default: 'moderate',
    },
    daysPerWeek: { type: Number, min: 1, max: 7, default: 3 },
    equipment: { type: [String], default: ['bodyweight'] },
    injuries: { type: String, default: '' },
    dailyCalorieGoal: { type: Number, default: 2200 },

    friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    friendRequests: [
      {
        from: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        createdAt: { type: Date, default: Date.now },
      },
    ],

    appleHealthConnected: { type: Boolean, default: false },
    appleHealthLastSync: { type: Date },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  if (!this.password) return Promise.resolve(false);
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.bmr = function bmr() {
  // Mifflin-St Jeor equation
  if (!this.weightKg || !this.heightCm || !this.age) return null;
  const base = 10 * this.weightKg + 6.25 * this.heightCm - 5 * this.age;
  if (this.gender === 'male') return Math.round(base + 5);
  if (this.gender === 'female') return Math.round(base - 161);
  return Math.round(base - 78); // average offset for 'other'/unspecified
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
  const obj = this.toObject({ virtuals: true });
  delete obj.password;
  delete obj.googleId;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
