const GymLog = require('../models/GymLog');
const Group = require('../models/Group');

async function createLog(req, res) {
  const { date, workoutPlan, dayFocus, durationMinutes, caloriesBurned, caloriesSource, notes, group } = req.body;

  const log = await GymLog.create({
    user: req.user._id,
    date: date || Date.now(),
    workoutPlan: workoutPlan || null,
    dayFocus,
    durationMinutes,
    caloriesBurned,
    caloriesSource,
    notes,
    group: group || null,
  });

  res.status(201).json({ log });
}

async function myLogs(req, res) {
  const { from, to } = req.query;
  const filter = { user: req.user._id };
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
  }

  const logs = await GymLog.find(filter).sort({ date: -1 }).populate('workoutPlan', 'title');
  res.json({ logs });
}

async function stats(req, res) {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [weekCount, monthCount, totalCount, all] = await Promise.all([
    GymLog.countDocuments({ user: req.user._id, date: { $gte: startOfWeek } }),
    GymLog.countDocuments({ user: req.user._id, date: { $gte: startOfMonth } }),
    GymLog.countDocuments({ user: req.user._id }),
    GymLog.find({ user: req.user._id }).sort({ date: -1 }).select('date caloriesBurned'),
  ]);

  // Compute current streak (consecutive days with a logged workout)
  let streak = 0;
  const daySet = new Set(all.map((l) => new Date(l.date).toDateString()));
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  while (daySet.has(cursor.toDateString())) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  const totalCaloriesBurned = all.reduce((sum, l) => sum + (l.caloriesBurned || 0), 0);

  res.json({
    workoutsThisWeek: weekCount,
    workoutsThisMonth: monthCount,
    totalWorkouts: totalCount,
    currentStreakDays: streak,
    totalCaloriesBurned,
  });
}

async function groupFeed(req, res) {
  const group = await Group.findById(req.params.groupId);
  if (!group) return res.status(404).json({ message: 'Group not found' });
  if (!group.members.some((m) => String(m) === String(req.user._id))) {
    return res.status(403).json({ message: 'You are not a member of this group' });
  }

  const logs = await GymLog.find({ user: { $in: group.members } })
    .sort({ date: -1 })
    .limit(50)
    .populate('user', 'name avatarUrl')
    .populate('workoutPlan', 'title');

  res.json({ logs });
}

async function deleteLog(req, res) {
  const log = await GymLog.findById(req.params.id);
  if (!log) return res.status(404).json({ message: 'Log not found' });
  if (String(log.user) !== String(req.user._id)) {
    return res.status(403).json({ message: 'Not authorized' });
  }
  await log.deleteOne();
  res.json({ message: 'Log deleted' });
}

module.exports = { createLog, myLogs, stats, groupFeed, deleteLog };
