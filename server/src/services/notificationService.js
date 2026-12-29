import mongoose from 'mongoose';
import Notification from '../models/Notification.js';
import Supplier from '../models/Supplier.js';
import User from '../models/User.js';

export async function getSupplierOwnerId(supplierId) {
  if (!supplierId || !mongoose.isValidObjectId(supplierId)) return null;
  const supplier = await Supplier.findById(supplierId).select('owner').lean();
  return supplier?.owner || null;
}

const PREF_KEY_BY_TYPE = {
  enquiry_created: 'inAppEnquiries',
  enquiry_responded: 'inAppEnquiries',
  enquiry_status: 'inAppEnquiries',
  order_created: 'inAppOrders',
  order_status: 'inAppOrders',
  new_message: 'inAppMessages',
};

export async function notifyUser({ recipient, type, title, message, link }) {
  if (!recipient || !mongoose.isValidObjectId(recipient)) return null;
  try {
    const prefKey = PREF_KEY_BY_TYPE[type];
    if (prefKey) {
      const user = await User.findById(recipient)
        .select('notificationPreferences')
        .lean();
      if (user?.notificationPreferences?.[prefKey] === false) {
        return null;
      }
    }

    const cleanTitle = String(title || '').slice(0, 150);
    const thirtySecondsAgo = new Date(Date.now() - 30 * 1000);
    const duplicate = await Notification.findOne({
      recipient,
      type,
      title: cleanTitle,
      createdAt: { $gte: thirtySecondsAgo },
    })
      .select('_id')
      .lean();
    if (duplicate) return null;

    return await Notification.create({
      recipient,
      type,
      title: cleanTitle,
      message: String(message || '').slice(0, 500),
      link: link || '/enquiries',
    });
  } catch (err) {
    console.error(`[NOTIFY] Failed to create notification: ${err.message}`);
    return null;
  }
}
