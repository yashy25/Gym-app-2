const Group = require('../models/Group');

async function createGroup(req, res) {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ message: 'Group name is required' });

  const group = await Group.create({
    name,
    description,
    owner: req.user._id,
    members: [req.user._id],
  });
  res.status(201).json({ group });
}

async function myGroups(req, res) {
  const groups = await Group.find({ members: req.user._id })
    .populate('members', 'name email avatarUrl')
    .populate('owner', 'name email');
  res.json({ groups });
}

async function getGroup(req, res) {
  const group = await Group.findById(req.params.id)
    .populate('members', 'name email avatarUrl fitnessGoal')
    .populate('owner', 'name email');
  if (!group) return res.status(404).json({ message: 'Group not found' });
  if (!group.members.some((m) => String(m._id) === String(req.user._id))) {
    return res.status(403).json({ message: 'You are not a member of this group' });
  }
  res.json({ group });
}

async function joinGroup(req, res) {
  const { inviteCode } = req.body;
  const group = await Group.findOne({ inviteCode });
  if (!group) return res.status(404).json({ message: 'Invalid invite code' });

  if (!group.members.includes(req.user._id)) {
    group.members.push(req.user._id);
    await group.save();
  }
  res.json({ group });
}

async function leaveGroup(req, res) {
  const group = await Group.findById(req.params.id);
  if (!group) return res.status(404).json({ message: 'Group not found' });

  group.members = group.members.filter((m) => String(m) !== String(req.user._id));
  await group.save();
  res.json({ message: 'Left group' });
}

module.exports = { createGroup, myGroups, getGroup, joinGroup, leaveGroup };
