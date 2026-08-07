const CalorieEntry = require('../models/CalorieEntry');
const HealthSync = require('../models/HealthSync');
const { searchFoods } = require('../services/foodDatabase');

function startEndOfDay(dateStr) {
  const d = dateStr ? new Date(dateStr) : new Date();
  const start = new Date(d);
  start.setHours(0, 0, 0, 0);
  const end = new Date(d);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

async function addEntry(req, res) {
  const { date, mealType, foodName, quantity, calories, proteinG, carbsG, fatsG } = req.body;
  if (!foodName || calories === undefined) {
    return res.status(400).json({ message: 'foodName and calories are required' });
  }

  const entry = await CalorieEntry.create({
    user: req.user._id,
    date: date || Date.now(),
    mealType,
    foodName,
    quantity,
    calories,
    proteinG,
    carbsG,
    fatsG,
  });

  res.status(201).json({ entry });
}

async function myEntries(req, res) {
  const { date } = req.query;
  const { start, end } = startEndOfDay(date);

  const entries = await CalorieEntry.find({ user: req.user._id, date: { $gte: start, $lte: end } }).sort({
    date: 1,
  });

  const consumed = entries.reduce((sum, e) => sum + e.calories, 0);

  const healthDoc = await HealthSync.findOne({
    user: req.user._id,
    date: { $gte: start, $lte: end },
  });
  const burned =
    (healthDoc && healthDoc.activeCaloriesBurned + healthDoc.restingCaloriesBurned) || 0;

  res.json({
    entries,
    totals: {
      caloriesConsumed: consumed,
      proteinG: entries.reduce((s, e) => s + (e.proteinG || 0), 0),
      carbsG: entries.reduce((s, e) => s + (e.carbsG || 0), 0),
      fatsG: entries.reduce((s, e) => s + (e.fatsG || 0), 0),
      caloriesBurned: burned,
      dailyGoal: req.user.dailyCalorieGoal,
      net: consumed - burned,
    },
  });
}

async function deleteEntry(req, res) {
  const entry = await CalorieEntry.findById(req.params.id);
  if (!entry) return res.status(404).json({ message: 'Entry not found' });
  if (String(entry.user) !== String(req.user._id)) {
    return res.status(403).json({ message: 'Not authorized' });
  }
  await entry.deleteOne();
  res.json({ message: 'Entry deleted' });
}

async function foodSearch(req, res) {
  res.json({ results: searchFoods(req.query.q) });
}

module.exports = { addEntry, myEntries, deleteEntry, foodSearch };
