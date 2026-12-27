import mongoose from 'mongoose';
import Notification from '../models/Notification.js';
import Supplier from '../models/Supplier.js';

export async function getSupplierOwnerId(supplierId) {
  if (!supplierId || !mongoose.isValidObjectId(supplierId)) return null;
  const supplier = await Supplier.findById(supplierId).select('owner').lean();
  return supplier?.owner || null;
}

export async function notifyUser({ recipient, type, title, message, link }) {
  if (!recipient || !mongoose.isValidObjectId(recipient)) return null;
  try {
    return await Notification.create({
      recipient,
      type,
      title: String(title || '').slice(0, 150),
      message: String(message || '').slice(0, 500),
      link: link || '/enquiries',
    });
  } catch (err) {
    console.error(`[NOTIFY] Failed to create notification: ${err.message}`);
    return null;
  }
}
