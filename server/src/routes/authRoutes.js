import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { COOKIE_NAME, requireAuth } from '../middleware/auth.js';
import { isDbConnected } from '../utils/productNormalizer.js';
import { recordAuditEvent } from '../services/auditService.js';

const router = Router();
const WEEK = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  secure: process.env.NODE_ENV === 'production',
});

const publicUser = (u) => ({ id: String(u._id), name: u.name, email: u.email, role: u.role });
const fail = (res, status, message) => res.status(status).json({ success: false, message });

// Slows down password guessing: 20 attempts per address every 15 minutes.
const attempts = new Map();
function limit(req, res, next) {
  const now = Date.now();
  let entry = attempts.get(req.ip);
  if (!entry || entry.resetAt < now) entry = { count: 0, resetAt: now + 15 * 60 * 1000 };
  entry.count += 1;
  attempts.set(req.ip, entry);
  return entry.count > 20 ? fail(res, 429, 'Too many attempts. Try again in 15 minutes.') : next();
}

function ready(_req, res, next) {
  if (!process.env.JWT_SECRET) return fail(res, 503, 'Sign-in is not set up: JWT_SECRET is missing.');
  if (!isDbConnected()) return fail(res, 503, 'The database is not connected.');
  return next();
}

function startSession(res, user, status) {
  const token = jwt.sign({ sub: String(user._id) }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: WEEK });
  return res.status(status).json({ success: true, user: publicUser(user) });
}

const string = (value) => (typeof value === 'string' ? value.trim() : '');

router.post('/register', limit, ready, async (req, res, next) => {
  const name = string(req.body.name);
  const email = string(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  // Nobody can register themselves as admin.
  const role = req.body.role === 'supplier' ? 'supplier' : 'buyer';

  if (!name || name.length > 100) return fail(res, 400, 'Enter your name (up to 100 characters).');
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail(res, 400, 'Enter a valid email address.');
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    return fail(res, 400, 'Password must be 8 to 72 characters.');
  }

  try {
    if (await User.findOne({ email })) return fail(res, 409, 'An account with this email already exists.');
    const user = await User.create({ name, email, role, passwordHash: await bcrypt.hash(password, 12) });
    await recordAuditEvent({
      eventType: 'auth.register',
      user,
      targetType: 'User',
      targetId: user._id,
      summary: `Registered ${user.role} account.`,
    });
    return startSession(res, user, 201);
  } catch (error) {
    if (error.code === 11000) return fail(res, 409, 'An account with this email already exists.');
    return next(error);
  }
});

router.post('/login', limit, ready, async (req, res, next) => {
  const email = string(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  try {
    const user = email && (await User.findOne({ email }).select('+passwordHash'));
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return fail(res, 401, 'Wrong email or password.');
    }
    await recordAuditEvent({
      eventType: 'auth.login',
      user,
      targetType: 'User',
      targetId: user._id,
      summary: `Signed in (${user.role}).`,
    });
    return startSession(res, user, 200);
  } catch (error) {
    return next(error);
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions());
  return res.json({ success: true });
});

router.get('/me', requireAuth, (req, res) => res.json({ success: true, user: publicUser(req.user) }));

export default router;