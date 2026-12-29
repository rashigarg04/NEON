import { Router } from 'express';
import mongoose from 'mongoose';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const handle = (fn) => (req, res, next) => fn(req, res).catch(next);

const DEFAULT_PREFS = {
  inAppEnquiries: true,
  inAppOrders: true,
  inAppMessages: true,
  emailNotifications: false,
  securityAlerts: true,
};

router.get(
  '/',
  handle(async (req, res) => {
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ recipient: req.user._id })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      Notification.countDocuments({ recipient: req.user._id, isRead: false }),
    ]);

    return res.json({
      success: true,
      notifications,
      unreadCount,
    });
  })
);

router.get(
  '/preferences',
  handle(async (req, res) => {
    const user = await User.findById(req.user._id)
      .select('notificationPreferences')
      .lean();
    return res.json({
      success: true,
      preferences: {
        ...DEFAULT_PREFS,
        ...(user?.notificationPreferences || {}),
        securityAlerts: true,
      },
      emailServiceConfigured: Boolean(process.env.SMTP_HOST),
    });
  })
);

router.patch(
  '/preferences',
  handle(async (req, res) => {
    const body = req.body || {};
    const nextPrefs = {
      inAppEnquiries: body.inAppEnquiries !== false,
      inAppOrders: body.inAppOrders !== false,
      inAppMessages: body.inAppMessages !== false,
      emailNotifications: Boolean(body.emailNotifications),
      // Security alerts always remain enabled.
      securityAlerts: true,
    };

    await User.findByIdAndUpdate(req.user._id, {
      $set: { notificationPreferences: nextPrefs },
    });

    return res.json({
      success: true,
      preferences: nextPrefs,
      emailServiceConfigured: Boolean(process.env.SMTP_HOST),
    });
  })
);

router.patch(
  '/read-all',
  handle(async (req, res) => {
    await Notification.updateMany(
      { recipient: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );
    return res.json({ success: true });
  })
);

router.patch(
  '/:id/read',
  handle(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }
    const updated = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { $set: { isRead: true } },
      { new: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }
    return res.json({ success: true, notification: updated });
  })
);

export default router;
