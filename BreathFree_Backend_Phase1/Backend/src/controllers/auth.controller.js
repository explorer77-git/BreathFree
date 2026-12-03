const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken } = require('../utils/token');
const { registerSchema, loginSchema } = require('../utils/validation');

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    dateJoined: user.dateJoined,
    profile: user.profile || {},
  };
}

async function register(req, res) {
  const data = registerSchema.parse(req.body);
  const email = data.email.toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ message: 'An account with this email already exists.' });

  const passwordHash = await bcrypt.hash(data.password, 12);
  const user = await User.create({ name: data.name, email, passwordHash });
  const token = signToken(user._id.toString());

  return res.status(201).json({ token, user: publicUser(user) });
}

async function login(req, res) {
  const data = loginSchema.parse(req.body);
  const email = data.email.toLowerCase();
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) return res.status(401).json({ message: 'Invalid email or password.' });

  const valid = await bcrypt.compare(data.password, user.passwordHash);
  if (!valid) return res.status(401).json({ message: 'Invalid email or password.' });

  const token = signToken(user._id.toString());
  return res.json({ token, user: publicUser(user) });
}

async function me(req, res) {
  return res.json({ user: publicUser(req.user) });
}

module.exports = { register, login, me };
