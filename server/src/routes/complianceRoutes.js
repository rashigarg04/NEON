import { Router } from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Supplier from '../models/Supplier.js';
import TradeDocument, { TRADE_DOCUMENT_TYPES } from '../models/TradeDocument.js';
import ComplianceReference from '../models/ComplianceReference.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });
const clean = (val, max = 120) =>
  typeof val === 'string' ? val.trim().slice(0, max) : '';
const handle = (fn) => (req, res, next) => fn(req, res).catch(next);
const validId = (id) => mongoose.isValidObjectId(id);

const DEFAULT_REQUIRED_DOCS = [
  'commercial_invoice',
  'packing_list',
  'certificate_of_origin',
];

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

    const [product, supplier, docs] = await Promise.all([
      order.product
        ? Product.findById(order.product)
            .select('hsCode countryOfOrigin exportDocumentation importRequirements')
            .lean()
        : null,
      Supplier.findById(order.supplier).select('countryOfOperation').lean(),
      TradeDocument.find({ order: order._id })
        .select('documentType status title')
        .lean(),
    ]);

    const hsCode = product?.hsCode || '';
    const originCountry =
      product?.countryOfOrigin || supplier?.countryOfOperation || 'Not specified';
    const destinationCountry = order.destinationCountry;

    let reference = null;
    if (hsCode) {
      reference = await ComplianceReference.findOne({
        hsCode,
        destinationCountry: { $in: [destinationCountry, 'Global'] },
      })
        .sort({ createdAt: -1 })
        .lean();
    }

    const expectedTypes =
      reference?.requiredDocumentTypes?.length > 0
        ? reference.requiredDocumentTypes
        : DEFAULT_REQUIRED_DOCS;

    const uploadedTypes = new Set(docs.map((d) => d.documentType));
    const verifiedTypes = new Set(
      docs.filter((d) => d.status === 'verified').map((d) => d.documentType)
    );

    const missingDocuments = expectedTypes.filter((t) => !uploadedTypes.has(t));
    const unverifiedDocuments = expectedTypes.filter(
      (t) => uploadedTypes.has(t) && !verifiedTypes.has(t)
    );

    return res.json({
      success: true,
      compliance: {
        orderId: String(order._id),
        orderNumber: order.orderNumber,
        hsCode: hsCode || 'Not assigned',
        originCountry,
        destinationCountry,
        expectedDocuments: expectedTypes,
        missingDocuments,
        unverifiedDocuments,
        uploadedCount: docs.length,
        referenceNotes: reference?.notes || '',
        disclaimer:
          'Informational trade compliance summary only. NEON does not calculate customs duties, issue legal advice, or guarantee regulatory clearance.',
      },
    });
  })
);

router.get(
  '/references',
  requireRole('admin'),
  handle(async (_req, res) => {
    const references = await ComplianceReference.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return res.json({ success: true, references });
  })
);

router.post(
  '/references',
  requireRole('admin'),
  handle(async (req, res) => {
    const body = req.body || {};
    const hsCode = clean(body.hsCode, 30);
    const title = clean(body.title, 150);
    const destinationCountry = clean(body.destinationCountry, 100) || 'Global';
    const notes = clean(body.notes, 2000);
    const requiredDocumentTypes = Array.isArray(body.requiredDocumentTypes)
      ? body.requiredDocumentTypes.filter((t) =>
          TRADE_DOCUMENT_TYPES.includes(t)
        )
      : DEFAULT_REQUIRED_DOCS;

    if (!hsCode || !title) {
      return fail(res, 400, 'HS code and title are required.');
    }

    const reference = await ComplianceReference.create({
      hsCode,
      title,
      destinationCountry,
      requiredDocumentTypes:
        requiredDocumentTypes.length > 0
          ? requiredDocumentTypes
          : DEFAULT_REQUIRED_DOCS,
      notes,
      updatedBy: req.user._id,
    });

    return res.status(201).json({ success: true, reference });
  })
);

export default router;
