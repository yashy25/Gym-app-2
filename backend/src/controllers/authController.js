const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { googleEnabled } = require('../config/passport');

async function signup(req, res) {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: 'An account with that email already exists' });
  }

  const user = await User.create({ name, email: email.toLowerCase(), password, authProvider: 'local' });
  const token = generateToken(user._id);
  res.status(201).json({ token, user: user.toSafeJSON() });
}

async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const token = generateToken(user._id);
  res.json({ token, user: user.toSafeJSON() });
}

async function me(req, res) {
  res.json({ user: req.user.toSafeJSON() });
}

async function googleCallback(req, res) {
  const token = generateToken(req.user._id);
  const redirectBase = process.env.CLIENT_URL || 'http://localhost:5173';
  res.redirect(`${redirectBase}/oauth-success?token=${token}`);
}

async function authStatus(req, res) {
  res.json({ googleEnabled });
}

module.exports = { signup, login, me, googleCallback, authStatus };
