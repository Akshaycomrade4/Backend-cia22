// Handles sign-up, login and "who am I".
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

// Create a signed token that proves who the user is. Valid for 7 days.
function createToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// Only send safe fields to the browser (never the password hash).
function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}

// POST /api/auth/register
async function register(req, res) {
  const { name, email, password } = req.body;

  const exists = await User.findOne({ email });
  if (exists) throw new AppError('An account with this email already exists', 409);

  // Everyone who signs up is a student. Admins are created by the seed script.
  const user = await User.create({ name, email, password, role: 'student' });
  res.status(201).json({ token: createToken(user), user: publicUser(user) });
}

// POST /api/auth/login
async function login(req, res) {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  // Same message for "no such user" and "wrong password", so attackers
  // can't find out which emails are registered.
  if (!user || !(await user.checkPassword(password))) {
    throw new AppError('Incorrect email or password', 401);
  }

  res.json({ token: createToken(user), user: publicUser(user) });
}

// GET /api/auth/me
async function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

module.exports = { register, login, me };
