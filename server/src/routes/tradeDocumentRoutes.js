import { Router } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import Order from '../models/Order.js';
import Supplier from '../models/Supplier.js';
import TradeDocument, { TRADE_DOCUMENT_TYPES } from '../models/TradeDocument.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_DOCS_PER_ORDER = 25;

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });
const clean = (val, max = 120) =>
  typeof val === 'string' ? val.trim().slice(0, max) : '';
const handle = (fn) => (req, res, next) => fn(req, res).catch(next);
const validId = (id) => mongoose.isValidObjectId(id);

function detectMagicMime(buffer) {
  const start = buffer.subarray(0, 8).toString('hex');
  if (start.startsWith('255044462d')) return 'application/pdf';
  if (start === '89504e470d0a1a0a') return 'image/png';
  if (start.startsWith('ffd8ff')) return 'image/jpeg';
  return null;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1, fields: 6 },
}).single('file');

const receiveFile = (req, res, next) =>
  upload(req, res, (err) =>
    err
      ? fail(
          res,
          400,
          err.code === 'LIMIT_FILE_SIZE'
            ? 'The file must be 5 MB or smaller.'
            : 'Upload failed.'
        )
      : next()
  );

async function canAccessOrder(orderId, user) {
  if (!validId(orderId)) return null;
  const order = await Order.findById(orderId).lean();
  if (!order) return null;

  if (user.role === 'admin') return order;
  if (user.role === 'buyer' && String(order.buyer) === String(user._id)) {
    return order;
  }
  if (user.role === 'supplier') {
    const supplier = await Supplier.findOne({ owner: user._id })
      .select('_id')
      .lean();
    if (supplier && String(order.supplier) === String(supplier._id)) {
      return order;
    }
  }
  return null;
}

router.get(
  '/order/:orderId',
  handle(async (req, res) => {
    const order = await canAccessOrder(req.params.orderId, req.user);
    if (!order) return fail(res, 404, 'Order not found.');

    const documents = await TradeDocument.find({ order: order._id })
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ success: true, documents });
  })
);

router.post(
  '/order/:orderId',
  receiveFile,
  handle(async (req, res) => {
    const order = await canAccessOrder(req.params.orderId, req.user);
    if (!order) return fail(res, 404, 'Order not found.');

    const documentType = clean(req.body?.documentType, 50);
    const title = clean(req.body?.title, 120);
    const referenceNumber = clean(req.body?.referenceNumber, 80);

    if (!TRADE_DOCUMENT_TYPES.includes(documentType)) {
      return fail(res, 400, 'Choose a valid trade document type.');
    }
    if (!title) {
      return fail(res, 400, 'Document title is required.');
    }
    if (!req.file) {
      return fail(res, 400, 'Choose a PDF, JPG, or PNG file to upload.');
    }

    const mimeType = detectMagicMime(req.file.buffer);
    if (!mimeType) {
      return fail(res, 400, 'Only PDF, JPG, and PNG files are allowed.');
    }

    const count = await TradeDocument.countDocuments({ order: order._id });
    if (count >= MAX_DOCS_PER_ORDER) {
      return fail(
        res,
        400,
        `Maximum of ${MAX_DOCS_PER_ORDER} documents per order reached.`
      );
    }

    const doc = await TradeDocument.create({
      order: order._id,
      uploadedBy: req.user._id,
      uploaderRole: req.user.role,
      documentType,
      title,
      referenceNumber,
      fileName:
        clean(req.file.originalname, 150).replace(/[^\w. -]/g, '_') ||
        'trade-document',
      mimeType,
      size: req.file.size,
      data: req.file.buffer,
      status: 'pending',
    });

    const metadata = doc.toObject();
    delete metadata.data;

    return res.status(201).json({
      success: true,
      message: 'Trade document uploaded (pending verification).',
      document: metadata,
    });
  })
);

router.get(
  '/:id/file',
  handle(async (req, res) => {
    if (!validId(req.params.id)) {
      return fail(res, 404, 'Document not found.');
    }
    const doc = await TradeDocument.findById(req.params.id).select('+data');
    if (!doc) return fail(res, 404, 'Document not found.');

    const order = await canAccessOrder(doc.order, req.user);
    if (!order) return fail(res, 404, 'Document not found.');

    res.set({
      'Content-Type': doc.mimeType,
      'Content-Disposition': `attachment; filename="${doc.fileName}"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
    });
    return res.send(doc.data);
  })
);

router.patch(
  '/:id/status',
  requireRole('admin'),
  handle(async (req, res) => {
    if (!validId(req.params.id)) {
      return fail(res, 404, 'Document not found.');
    }
    const status = clean(req.body?.status, 20);
    const reviewNote = clean(req.body?.reviewNote, 500);

    if (!['verified', 'rejected'].includes(status)) {
      return fail(res, 400, 'Status must be verified or rejected.');
    }
    if (status === 'rejected' && !reviewNote) {
      return fail(res, 400, 'Provide a review note when rejecting a document.');
    }

    const updated = await TradeDocument.findByIdAndUpdate(
      req.params.id,
      {
        status,
        reviewNote,
        reviewedBy: req.user._id,
        reviewedAt: new Date(),
      },
      { new: true }
    ).lean();

    if (!updated) return fail(res, 404, 'Document not found.');
    return res.json({ success: true, document: updated });
  })
);

export default router;
