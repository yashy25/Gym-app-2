const User = require('../models/User');

const PROFILE_FIELDS = [
  'name',
  'age',
  'weightKg',
  'heightCm',
  'gender',
  'fitnessGoal',
  'experienceLevel',
  'activityLevel',
  'daysPerWeek',
  'equipment',
  'injuries',
  'dailyCalorieGoal',
  'avatarUrl',
];

async function updateProfile(req, res) {
  PROFILE_FIELDS.forEach((field) => {
    if (req.body[field] !== undefined) {
      req.user[field] = req.body[field];
    }
  });
  await req.user.save();
  res.json({ user: req.user.toSafeJSON() });
}

async function searchUsers(req, res) {
  const q = (req.query.q || '').trim();
  if (!q) return res.json({ users: [] });

  const users = await User.find({
    _id: { $ne: req.user._id },
    $or: [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }],
  })
    .select('name email avatarUrl')
    .limit(10);

  res.json({ users });
}

async function sendFriendRequest(req, res) {
  const { userId } = req.params;
  if (userId === String(req.user._id)) {
    return res.status(400).json({ message: "You can't add yourself" });
  }

  const target = await User.findById(userId);
  if (!target) return res.status(404).json({ message: 'User not found' });

  if (target.friends.includes(req.user._id)) {
    return res.status(409).json({ message: 'Already friends' });
  }
  if (target.friendRequests.some((r) => String(r.from) === String(req.user._id))) {
    return res.status(409).json({ message: 'Request already sent' });
  }

  target.friendRequests.push({ from: req.user._id });
  await target.save();
  res.status(201).json({ message: 'Friend request sent' });
}

async function respondFriendRequest(req, res) {
  const { userId } = req.params; // the requester
  const { accept } = req.body;

  req.user.friendRequests = req.user.friendRequests.filter((r) => String(r.from) !== userId);

  if (accept) {
    const requester = await User.findById(userId);
    if (!requester) return res.status(404).json({ message: 'User not found' });

    if (!req.user.friends.includes(requester._id)) req.user.friends.push(requester._id);
    if (!requester.friends.includes(req.user._id)) requester.friends.push(req.user._id);
    await requester.save();
  }

  await req.user.save();
  res.json({ message: accept ? 'Friend request accepted' : 'Friend request declined' });
}

async function listFriends(req, res) {
  const user = await req.user.populate('friends', 'name email avatarUrl fitnessGoal');
  await req.user.populate('friendRequests.from', 'name email avatarUrl');
  res.json({ friends: user.friends, pendingRequests: req.user.friendRequests });
}

module.exports = {
  updateProfile,
  searchUsers,
  sendFriendRequest,
  respondFriendRequest,
  listFriends,
};
