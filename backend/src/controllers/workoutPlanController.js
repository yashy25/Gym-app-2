const WorkoutPlan = require('../models/WorkoutPlan');
const Group = require('../models/Group');

async function assertCanAccess(plan, userId) {
  const uid = String(userId);
  if (String(plan.createdBy) === uid) return true;
  if (plan.sharedWith.some((id) => String(id) === uid)) return true;
  if (plan.group) {
    const group = await Group.findById(plan.group);
    if (group && group.members.some((m) => String(m) === uid)) return true;
  }
  return false;
}

async function createPlan(req, res) {
  const { title, description, days, goal, difficulty, group, sharedWith, isAIGenerated, aiSourceAnswers } = req.body;

  if (!title || !Array.isArray(days) || days.length === 0) {
    return res.status(400).json({ message: 'Title and at least one training day are required' });
  }

  if (group) {
    const groupDoc = await Group.findById(group);
    if (!groupDoc || !groupDoc.members.some((m) => String(m) === String(req.user._id))) {
      return res.status(403).json({ message: 'You are not a member of that group' });
    }
  }

  const plan = await WorkoutPlan.create({
    title,
    description,
    createdBy: req.user._id,
    group: group || null,
    sharedWith: sharedWith || [],
    goal,
    difficulty,
    days,
    isAIGenerated: Boolean(isAIGenerated),
    aiSourceAnswers: aiSourceAnswers || null,
  });

  res.status(201).json({ plan });
}

async function myPlans(req, res) {
  const groups = await Group.find({ members: req.user._id }).select('_id');
  const groupIds = groups.map((g) => g._id);

  const plans = await WorkoutPlan.find({
    $or: [{ createdBy: req.user._id }, { sharedWith: req.user._id }, { group: { $in: groupIds } }],
  })
    .populate('createdBy', 'name email avatarUrl')
    .populate('group', 'name')
    .sort({ createdAt: -1 });

  res.json({ plans });
}

async function getPlan(req, res) {
  const plan = await WorkoutPlan.findById(req.params.id)
    .populate('createdBy', 'name email avatarUrl')
    .populate('sharedWith', 'name email avatarUrl')
    .populate('group', 'name members');

  if (!plan) return res.status(404).json({ message: 'Plan not found' });
  if (!(await assertCanAccess(plan, req.user._id))) {
    return res.status(403).json({ message: 'You do not have access to this plan' });
  }
  res.json({ plan });
}

async function updatePlan(req, res) {
  const plan = await WorkoutPlan.findById(req.params.id);
  if (!plan) return res.status(404).json({ message: 'Plan not found' });
  if (String(plan.createdBy) !== String(req.user._id)) {
    return res.status(403).json({ message: 'Only the plan creator can edit it' });
  }

  const editable = ['title', 'description', 'days', 'goal', 'difficulty', 'sharedWith', 'group'];
  editable.forEach((field) => {
    if (req.body[field] !== undefined) plan[field] = req.body[field];
  });

  await plan.save();
  res.json({ plan });
}

async function deletePlan(req, res) {
  const plan = await WorkoutPlan.findById(req.params.id);
  if (!plan) return res.status(404).json({ message: 'Plan not found' });
  if (String(plan.createdBy) !== String(req.user._id)) {
    return res.status(403).json({ message: 'Only the plan creator can delete it' });
  }
  await plan.deleteOne();
  res.json({ message: 'Plan deleted' });
}

async function sharePlan(req, res) {
  const plan = await WorkoutPlan.findById(req.params.id);
  if (!plan) return res.status(404).json({ message: 'Plan not found' });
  if (String(plan.createdBy) !== String(req.user._id)) {
    return res.status(403).json({ message: 'Only the plan creator can share it' });
  }

  const { userIds } = req.body;
  if (!Array.isArray(userIds)) return res.status(400).json({ message: 'userIds must be an array' });

  const existing = new Set(plan.sharedWith.map(String));
  userIds.forEach((id) => existing.add(String(id)));
  plan.sharedWith = Array.from(existing);

  await plan.save();
  res.json({ plan });
}

module.exports = { createPlan, myPlans, getPlan, updatePlan, deletePlan, sharePlan };
