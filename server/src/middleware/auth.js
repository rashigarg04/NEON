import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const COOKIE_NAME = 'neon_token';

export async function requireAuth(req, res, next) {
  const signedOut = () => res.status(401).json({ success: false, message: 'Please sign in.' });
  const token = req.cookies?.[COOKIE_NAME];
  if (!token || !process.env.JWT_SECRET) return signedOut();

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return signedOut();
  }

  try {
    // Read the user each time so a changed role takes effect immediately.
    req.user = await User.findById(payload.sub).lean();
    return req.user ? next() : signedOut();
  } catch (error) {
    return next(error);
  }
}

// Use after requireAuth, for example: requireRole('admin')
export const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user?.role)
    ? next()
    : res.status(403).json({ success: false, message: 'You do not have permission to do this.' });

// Adds req.user when someone is signed in, and lets guests through.
export async function optionalAuth(req, _res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token || !process.env.JWT_SECRET) return next();
  try {
    const { sub } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.user = await User.findById(sub).lean();
  } catch {
    // An expired or invalid cookie is treated as a guest.
  }
  return next();
}