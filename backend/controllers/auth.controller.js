const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
// add this import so `User` is defined
const User = require('../models/User');
// if your controller uses Otp etc, ensure they are imported too
const Otp = require('../models/Otp');
const { generateOtp } = require('../utils/generateOtp');
const { sendEmail } = require('../services/email.service');

// optional helper to sign tokens consistently (used elsewhere when issuing tokens)
function signToken(payload) {
  const tokenPayload = { ...payload, v: global.TOKEN_VERSION || Date.now() };
  return jwt.sign(tokenPayload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

// ensure /me is exported so routes can call ctrl.me
async function me(req, res, next) {
  try {
    if (!req.user) return res.status(401).json({ ok: false, error: 'Not authenticated' });
    // normalize user shape for frontend consumption
    const u = req.user;
    const user = { id: u._id, email: u.email, name: u.name };
    return res.json({ ok: true, user });
  } catch (err) {
    next(err);
  }
}

exports.me = me;

async function signup(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already registered' });

    const hash = await bcrypt.hash(password, 10);
    // generate a username from the name/email to satisfy any unique username index
    const base = (name || email.split('@')[0] || 'user').toString().toLowerCase().replace(/[^a-z0-9]/g, '');
    let username = base;
    // ensure uniqueness by appending random suffix if needed
    let tries = 0;
    while (await User.findOne({ username })) {
      tries += 1;
      username = `${base}${Math.floor(Math.random() * 9000) + 1000}`;
      if (tries > 6) break;
    }

    let user;
    try {
      user = await User.create({ name, email, username, password: hash });
    } catch (err) {
      // handle duplicate key errors gracefully
      if (err.code === 11000) {
        // Figure out which key caused duplicate
        const key = Object.keys(err.keyValue || {})[0] || 'field';
        return res.status(400).json({ error: `Duplicate value for ${key}` });
      }
      throw err;
    }

    const token = signToken({ id: user._id, email: user.email });

    res.json({ token, user: { id: user._id, email: user.email, name: user.name } });
  } catch (err) { next(err); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: 'Invalid credentials' });

    const token = signToken({ id: user._id, email: user.email });

    res.json({ user: { id: user._id, email: user.email, name: user.name }, token });
  } catch (err) { next(err); }
}

// logout - on backend, token invalidation strategy is often stateless; keep endpoint for client to call to clear local token
async function logout(req, res) {
  // Optionally implement token blacklist here. For simplicity, client should delete token.
  res.json({ ok: true, message: 'Logged out on client. If you need server-side invalidation, implement blacklist.' });
}

// forgot password - sends OTP to email
async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'User not found' });

    const otp = generateOtp(6);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    await Otp.findOneAndDelete({ email }); // remove previous OTPs
    await Otp.create({ email, otp, expiresAt });

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
    const html = `<p>Your FocusFlick password reset OTP is <strong>${otp}</strong>. It expires in 10 minutes.</p>
      <p>Use at: <a href="${clientUrl}">${clientUrl}</a></p>`;

    await sendEmail({ to: email, subject: 'FocusFlick Password Reset OTP', html, text: `Your OTP: ${otp}` });

    res.json({ ok: true, message: 'OTP sent to email' });
  } catch (err) { next(err); }
}

// verify otp - returns a temporary token to allow password reset (short-lived)
async function verifyOtp(req, res, next) {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ error: 'Email and otp required' });

    const record = await Otp.findOne({ email, otp });
    if (!record) return res.status(400).json({ error: 'Invalid or expired OTP' });

    // Create a short-lived JWT to authorize password reset (e.g., 15 minutes)
    const resetToken = jwt.sign({ email }, process.env.JWT_SECRET || 'secret', { expiresIn: '15m' });

    // optionally delete OTP after verification
    await Otp.deleteOne({ _id: record._id });

    res.json({ ok: true, resetToken });
  } catch (err) { next(err); }
}

// reset password using resetToken
async function resetPassword(req, res, next) {
  try {
    const { resetToken, password } = req.body;
    if (!resetToken || !password) return res.status(400).json({ error: 'Token and new password required' });

    let payload;
    try {
      payload = jwt.verify(resetToken, process.env.JWT_SECRET || 'secret');
    } catch (err) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    const email = payload.email;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'User not found' });

    user.password = await bcrypt.hash(password, 10);
    await user.save();

    res.json({ ok: true, message: 'Password reset successful' });
  } catch (err) { next(err); }
}

module.exports = {
  signup,
  login,
  logout,
  forgotPassword,
  verifyOtp,
  resetPassword,
  me,
};