const HealthSync = require('../models/HealthSync');
const GymLog = require('../models/GymLog');
const User = require('../models/User');

function startOfDay(dateStr) {
  const d = dateStr ? new Date(dateStr) : new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

// Accepts one or more daily health records exported from the Apple Health
// app (e.g. via a Shortcuts automation or the HealthKit companion app
// posting JSON here). Upserts one HealthSync document per day.
async function syncHealthData(req, res) {
  const records = Array.isArray(req.body.records) ? req.body.records : [req.body];

  const results = [];
  for (const record of records) {
    const { date, activeCaloriesBurned, restingCaloriesBurned, steps, workoutType, durationMinutes } = record;
    const day = startOfDay(date);

    const doc = await HealthSync.findOneAndUpdate(
      { user: req.user._id, date: day },
      {
        $set: {
          activeCaloriesBurned: activeCaloriesBurned || 0,
          restingCaloriesBurned: restingCaloriesBurned || 0,
          steps: steps || 0,
          workoutType: workoutType || '',
          durationMinutes: durationMinutes || 0,
          source: 'apple_health',
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    results.push(doc);

    if (activeCaloriesBurned || durationMinutes) {
      await GymLog.findOneAndUpdate(
        { user: req.user._id, date: { $gte: day, $lt: new Date(day.getTime() + 86400000) }, caloriesSource: 'apple_health' },
        {
          user: req.user._id,
          date: day,
          durationMinutes: durationMinutes || 0,
          caloriesBurned: activeCaloriesBurned || 0,
          caloriesSource: 'apple_health',
          dayFocus: workoutType || 'Apple Health workout',
        },
        { upsert: true }
      );
    }
  }

  req.user.appleHealthConnected = true;
  req.user.appleHealthLastSync = new Date();
  await req.user.save();

  res.status(201).json({ synced: results.length, records: results });
}

async function myHealthData(req, res) {
  const { from, to } = req.query;
  const filter = { user: req.user._id };
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
  }
  const records = await HealthSync.find(filter).sort({ date: -1 }).limit(90);
  res.json({ records, connected: req.user.appleHealthConnected, lastSync: req.user.appleHealthLastSync });
}

async function disconnect(req, res) {
  await User.findByIdAndUpdate(req.user._id, { appleHealthConnected: false });
  res.json({ message: 'Apple Health disconnected' });
}

module.exports = { syncHealthData, myHealthData, disconnect };
