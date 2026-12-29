import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  getAdminAnalytics,
  getBuyerAnalytics,
  getSupplierAnalytics,
} from '../services/analyticsService.js';

const router = Router();
router.use(requireAuth);

const handle = (fn) => (req, res, next) => fn(req, res).catch(next);

router.get(
  '/buyer',
  requireRole('buyer'),
  handle(async (req, res) => {
    const data = await getBuyerAnalytics(req.user._id, req.query.range);
    return res.json({ success: true, ...data });
  })
);

router.get(
  '/supplier',
  requireRole('supplier'),
  handle(async (req, res) => {
    const data = await getSupplierAnalytics(req.user._id, req.query.range);
    return res.json({ success: true, ...data });
  })
);

router.get(
  '/admin',
  requireRole('admin'),
  handle(async (req, res) => {
    const data = await getAdminAnalytics(req.query.range);
    return res.json({ success: true, ...data });
  })
);

export default router;
