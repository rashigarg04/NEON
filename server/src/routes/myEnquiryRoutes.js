import { Router } from 'express';
import mongoose from 'mongoose';
import Enquiry from '../models/Enquiry.js';
import Message from '../models/Message.js';
import Product from '../models/Product.js';
import Supplier from '../models/Supplier.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { getSupplierOwnerId, notifyUser } from '../services/notificationService.js';

const router = Router();
router.use(requireAuth, requireRole('buyer', 'supplier'));

const fail = (res, status, message) => res.status(status).json({ success: false, message });
const handle = (fn) => (req, res, next) => fn(req, res).catch(next);

// Stored values for each status, including ones saved before this step.
const STATUSES = {
  pending: ['pending', 'submitted', 'under_review'],
  responded: ['responded', 'quoted'],
  accepted: ['accepted'],
  closed: ['closed'],
};
const publicStatus = (raw) => Object.keys(STATUSES).find((key) => STATUSES[key].includes(raw)) || 'pending';
const view = (e, unreadCount = 0) => ({ ...e, status: publicStatus(e.status), unreadCount });

// The only enquiries this person is allowed to see or change.
async function ownFilter(user) {
  if (user.role === 'buyer') return { buyer: user._id };
  const supplier = await Supplier.findOne({ owner: user._id }).lean();
  if (!supplier) return null;
  const products = await Product.find({ supplierId: supplier._id }).select('_id').lean();
  return { $or: [{ supplierId: supplier._id }, { productId: { $in: products.map((p) => p._id) } }] };
}

async function findOwnEnquiry(req) {
  if (!mongoose.isValidObjectId(req.params.id)) return null;
  const filter = await ownFilter(req.user);
  if (!filter) return null;
  return Enquiry.findOne({ ...filter, _id: req.params.id }).lean();
}

router.get('/', handle(async (req, res) => {
  const filter = await ownFilter(req.user);
  if (!filter) return res.json({ success: true, enquiries: [] });
  const { status, sort } = req.query;
  if (Object.hasOwn(STATUSES, status)) filter.status = { $in: STATUSES[status] };
  const enquiries = await Enquiry.find(filter)
    .sort({ createdAt: sort === 'oldest' ? 1 : -1 })
    .limit(100)
    .lean();

  const ids = enquiries.map((e) => e._id);
  const unreadAgg = ids.length
    ? await Message.aggregate([
        { $match: { enquiry: { $in: ids }, readBy: { $ne: req.user._id } } },
        { $group: { _id: '$enquiry', count: { $sum: 1 } } },
      ])
    : [];
  const unreadMap = new Map(unreadAgg.map((row) => [String(row._id), row.count]));

  return res.json({
    success: true,
    enquiries: enquiries.map((e) => view(e, unreadMap.get(String(e._id)) || 0)),
  });
}));

router.get('/:id', handle(async (req, res) => {
  const enquiry = await findOwnEnquiry(req);
  if (!enquiry) return fail(res, 404, 'Enquiry not found.');
  const unreadCount = await Message.countDocuments({
    enquiry: enquiry._id,
    readBy: { $ne: req.user._id },
  });
  return res.json({ success: true, enquiry: view(enquiry, unreadCount) });
}));

// Changes the enquiry only if it belongs to the user and is in an allowed status.
async function change(req, res, allowed, status, extra = {}) {
  const filter = await ownFilter(req.user);
  const updated =
    filter &&
    mongoose.isValidObjectId(req.params.id) &&
    (await Enquiry.findOneAndUpdate(
      { ...filter, _id: req.params.id, status: { $in: allowed.flatMap((s) => STATUSES[s]) } },
      { $set: { status }, $push: { history: { status, at: new Date() }, ...extra } },
      { new: true }
    ).lean());
  return updated
    ? res.json({ success: true, enquiry: view(updated) })
    : fail(res, 409, 'This enquiry cannot be changed. Reload and check its status.');
}

router.post('/:id/respond', requireRole('supplier'), handle(async (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!message || message.length > 3000) return fail(res, 400, 'Write a reply of up to 3000 characters.');
  const filter = await ownFilter(req.user);
  const updated =
    filter &&
    mongoose.isValidObjectId(req.params.id) &&
    (await Enquiry.findOneAndUpdate(
      { ...filter, _id: req.params.id, status: { $in: ['pending', 'responded'].flatMap((s) => STATUSES[s]) } },
      { $set: { status: 'responded' }, $push: { history: { status: 'responded', at: new Date() }, responses: { message, at: new Date() } } },
      { new: true }
    ).lean());
  if (!updated) return fail(res, 409, 'This enquiry cannot be changed. Reload and check its status.');

  if (updated.buyer) {
    await notifyUser({
      recipient: updated.buyer,
      type: 'enquiry_responded',
      title: 'Supplier Responded to Your Enquiry',
      message: `${updated.supplierName || 'Supplier'} replied to your enquiry for ${updated.productName || 'your request'}.`,
      link: '/enquiries',
    });
  }
  return res.json({ success: true, enquiry: view(updated) });
}));

router.patch('/:id/status', handle(async (req, res) => {
  const status = req.body?.status;
  // Only the buyer can accept, and only after a reply. Either side can close.
  let allowed = null;
  if (status === 'accepted' && req.user.role === 'buyer') allowed = ['responded'];
  else if (status === 'closed') allowed = ['pending', 'responded', 'accepted'];
  else return fail(res, 400, 'That status change is not allowed.');

  const filter = await ownFilter(req.user);
  const updated =
    filter &&
    mongoose.isValidObjectId(req.params.id) &&
    (await Enquiry.findOneAndUpdate(
      { ...filter, _id: req.params.id, status: { $in: allowed.flatMap((s) => STATUSES[s]) } },
      { $set: { status }, $push: { history: { status, at: new Date() } } },
      { new: true }
    ).lean());
  if (!updated) return fail(res, 409, 'This enquiry cannot be changed. Reload and check its status.');

  const recipient =
    req.user.role === 'buyer'
      ? await getSupplierOwnerId(updated.supplierId)
      : updated.buyer;
  if (recipient) {
    await notifyUser({
      recipient,
      type: 'enquiry_status',
      title: `Enquiry ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: `Enquiry for ${updated.productName || 'product'} was marked as ${status}.`,
      link: '/enquiries',
    });
  }
  return res.json({ success: true, enquiry: view(updated) });
}));

// Section 31 – Buyer-Supplier Conversation Messaging
const formatMessage = (m, userId) => ({
  id: String(m._id),
  enquiry: String(m.enquiry),
  senderId: String(m.sender),
  senderName: m.senderName,
  senderRole: m.senderRole,
  body: m.body,
  isRead: (m.readBy || []).some((id) => String(id) === String(userId)),
  createdAt: m.createdAt,
});

router.get('/:id/messages', handle(async (req, res) => {
  const enquiry = await findOwnEnquiry(req);
  if (!enquiry) return fail(res, 404, 'Enquiry not found.');

  const messages = await Message.find({ enquiry: enquiry._id })
    .sort({ createdAt: 1 })
    .limit(200)
    .lean();

  return res.json({
    success: true,
    messages: messages.map((m) => formatMessage(m, req.user._id)),
  });
}));

router.post('/:id/messages', handle(async (req, res) => {
  const enquiry = await findOwnEnquiry(req);
  if (!enquiry) return fail(res, 404, 'Enquiry not found.');
  if (publicStatus(enquiry.status) === 'closed') {
    return fail(res, 409, 'Cannot send messages on a closed enquiry.');
  }

  const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
  if (!body || body.length > 3000) {
    return fail(res, 400, 'Message must be between 1 and 3000 characters.');
  }

  const msg = await Message.create({
    enquiry: enquiry._id,
    sender: req.user._id,
    senderName: req.user.name,
    senderRole: req.user.role,
    body,
    readBy: [req.user._id],
  });

  const recipient =
    req.user.role === 'buyer'
      ? await getSupplierOwnerId(enquiry.supplierId)
      : enquiry.buyer;
  if (recipient) {
    await notifyUser({
      recipient,
      type: 'new_message',
      title: `New Message from ${req.user.name}`,
      message: body.slice(0, 140),
      link: '/enquiries',
    });
  }

  return res.status(201).json({
    success: true,
    message: formatMessage(msg, req.user._id),
  });
}));

router.patch('/:id/messages/read', handle(async (req, res) => {
  const enquiry = await findOwnEnquiry(req);
  if (!enquiry) return fail(res, 404, 'Enquiry not found.');

  await Message.updateMany(
    { enquiry: enquiry._id, readBy: { $ne: req.user._id } },
    { $addToSet: { readBy: req.user._id } }
  );

  return res.json({ success: true });
}));

export default router;
