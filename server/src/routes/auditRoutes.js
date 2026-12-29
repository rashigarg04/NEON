import { Router } from 'express';
import AuditLog from '../models/AuditLog.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

// Read-only: ordinary users cannot access, and no edit/delete routes exist.
router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.eventType) {
      filter.eventType = String(req.query.eventType).trim();
    }
    const logs = await AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    return res.json({ success: true, logs });
  } catch (error) {
    return next(error);
  }
});

export default router;
