const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const LoginHistory = require('../models/LoginHistory');

function issueToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

function publicUser(user) {
  const result = user.toObject();
  delete result.password;
  delete result.failedLoginAttempts;
  delete result.lockedUntil;
  return result;
}

exports.register = async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (![name, email, phone, password].every(value => typeof value === 'string' && value.trim())) {
    return res.status(400).json({ message: 'Name, email, phone, and password are required' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || password.length < 8 || password.length > 128 || name.length > 100 || phone.length > 30) {
    return res.status(400).json({ message: 'Enter valid details; password must be at least 8 characters' });
  }
  const user = await User.create({ name: name.trim(), email: email.trim().toLowerCase(), phone: phone.trim(), password: await bcrypt.hash(password, 12) });
  res.status(201).json({ token: issueToken(user), user: publicUser(user) });
};

exports.login = async (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!email || !password || email.length > 254 || password.length > 128) return res.status(400).json({ message: 'Enter a valid email and password' });
  const user = await User.findOne({ email }).select('+password');
  const ipAddress = req.ip;
  const browser = (req.get('user-agent') || '').slice(0, 300);
  if (user && user.lockedUntil && user.lockedUntil > new Date()) {
    await LoginHistory.create({ user: user._id, email, success: false, ipAddress, browser });
    return res.status(423).json({ message: 'Account temporarily locked. Try again in 15 minutes.' });
  }
  if (!user || !(await bcrypt.compare(password, user.password))) {
    if (user) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= 5) {
        user.failedLoginAttempts = 0;
        user.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
      }
      await user.save();
    }
    await LoginHistory.create({ user: user?._id, email, success: false, ipAddress, browser });
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  user.failedLoginAttempts = 0;
  user.lockedUntil = undefined;
  await user.save();
  await LoginHistory.create({ user: user._id, email, success: true, ipAddress, browser });
  res.json({ token: issueToken(user), user: publicUser(user) });
};

exports.me = async (req, res) => {
  const loginHistory = await LoginHistory.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20);
  res.json({ user: req.user, loginHistory });
};
