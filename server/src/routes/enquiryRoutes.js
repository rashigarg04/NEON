import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { createEnquiryController } from '../controllers/enquiryController.js';

const router = Router();

// Spam protection: 20 enquiries per address every 15 minutes.
const recent = new Map();
function limit(req, res, next) {
  const now = Date.now();
  let entry = recent.get(req.ip);
  if (!entry || entry.resetAt < now) entry = { count: 0, resetAt: now + 15 * 60 * 1000 };
  entry.count += 1;
  recent.set(req.ip, entry);
  if (entry.count > 20) {
    return res.status(429).json({ success: false, message: 'Too many enquiries. Try again in 15 minutes.' });
  }
  return next();
}

router.post('/', limit, requireAuth, requireRole('buyer'), createEnquiryController);

export default router;
