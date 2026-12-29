import { Router } from 'express';
import mongoose from 'mongoose';
import Enquiry from '../models/Enquiry.js';
import Product from '../models/Product.js';
import Supplier from '../models/Supplier.js';
import Quotation from '../models/Quotation.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { getSupplierOwnerId, notifyUser } from '../services/notificationService.js';

const router = Router();
router.use(requireAuth, requireRole('buyer', 'supplier'));

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });
const clean = (val, max = 500) =>
  typeof val === 'string' ? val.trim().slice(0, max) : '';
const handle = (fn) => (req, res, next) => fn(req, res).catch(next);
const validId = (id) => mongoose.isValidObjectId(id);

async function getAuthorizedEnquiry(enquiryId, user) {
  if (!validId(enquiryId)) return null;
  if (user.role === 'buyer') {
    const enquiry = await Enquiry.findOne({
      _id: enquiryId,
      buyer: user._id,
    }).lean();
    return enquiry ? { enquiry, supplier: null } : null;
  }
  const supplier = await Supplier.findOne({ owner: user._id }).lean();
  if (!supplier) return null;
  const products = await Product.find({ supplierId: supplier._id })
    .select('_id')
    .lean();
  const enquiry = await Enquiry.findOne({
    _id: enquiryId,
    $or: [
      { supplierId: supplier._id },
      { productId: { $in: products.map((p) => p._id) } },
    ],
  }).lean();
  return enquiry ? { enquiry, supplier } : null;
}

function validateQuoteFields(body = {}) {
  const quotedUnitPrice = Number(body.quotedUnitPrice);
  const minimumOrderQuantity = Number(body.minimumOrderQuantity);
  const proposedQuantity = Number(body.proposedQuantity);
  const validUntil = new Date(body.validUntil);
  const currency = clean(body.currency, 6).toUpperCase() || 'USD';
  const unit = clean(body.unit, 30) || 'Units';
  const terms = clean(body.terms, 2000);

  if (!Number.isFinite(quotedUnitPrice) || quotedUnitPrice < 0) {
    return { error: 'Quoted unit price must be 0 or greater.' };
  }
  if (!Number.isInteger(minimumOrderQuantity) || minimumOrderQuantity < 1) {
    return { error: 'Minimum order quantity must be a whole number of 1 or more.' };
  }
  if (!Number.isInteger(proposedQuantity) || proposedQuantity < 1) {
    return { error: 'Proposed quantity must be a whole number of 1 or more.' };
  }
  if (Number.isNaN(validUntil.getTime()) || validUntil.getTime() <= Date.now()) {
    return { error: 'Quotation validity date must be in the future.' };
  }

  return {
    data: {
      quotedUnitPrice,
      minimumOrderQuantity,
      proposedQuantity,
      validUntil,
      currency,
      unit,
      terms,
    },
  };
}

router.get(
  '/enquiry/:enquiryId',
  handle(async (req, res) => {
    const auth = await getAuthorizedEnquiry(req.params.enquiryId, req.user);
    if (!auth) return fail(res, 404, 'Enquiry not found.');

    const quotations = await Quotation.find({ enquiry: auth.enquiry._id })
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ success: true, quotations });
  })
);

router.post(
  '/enquiry/:enquiryId',
  requireRole('supplier'),
  handle(async (req, res) => {
    const auth = await getAuthorizedEnquiry(req.params.enquiryId, req.user);
    if (!auth) return fail(res, 404, 'Enquiry not found.');

    const { enquiry, supplier } = auth;
    if (!enquiry.buyer) {
      return fail(res, 400, 'Cannot create quotation for an unlinked guest enquiry.');
    }

    const { data, error } = validateQuoteFields(req.body);
    if (error) return fail(res, 400, error);

    const quotation = await Quotation.create({
      enquiry: enquiry._id,
      buyer: enquiry.buyer,
      supplier: supplier._id,
      productName: enquiry.productName || 'Requested Product',
      ...data,
      version: 1,
      status: 'Pending Review',
      negotiationHistory: [
        {
          version: 1,
          quotedUnitPrice: data.quotedUnitPrice,
          minimumOrderQuantity: data.minimumOrderQuantity,
          proposedQuantity: data.proposedQuantity,
          validUntil: data.validUntil,
          status: 'Pending Review',
          note: 'Initial quotation submitted by supplier.',
          byRole: 'supplier',
          at: new Date(),
        },
      ],
    });

    await notifyUser({
      recipient: enquiry.buyer,
      type: 'enquiry_responded',
      title: 'New Formal Quotation Received',
      message: `${supplier.companyName} quoted ${data.currency} ${data.quotedUnitPrice} per ${data.unit} for ${quotation.productName}.`,
      link: '/enquiries',
    });

    return res.status(201).json({
      success: true,
      message: 'Quotation submitted.',
      quotation,
    });
  })
);

router.patch(
  '/:id/revise',
  requireRole('supplier'),
  handle(async (req, res) => {
    if (!validId(req.params.id)) return fail(res, 404, 'Quotation not found.');
    const supplier = await Supplier.findOne({ owner: req.user._id }).lean();
    if (!supplier) return fail(res, 404, 'Quotation not found.');

    const quotation = await Quotation.findOne({
      _id: req.params.id,
      supplier: supplier._id,
    });
    if (!quotation) return fail(res, 404, 'Quotation not found.');
    if (quotation.status === 'Accepted') {
      return fail(res, 409, 'Accepted quotations cannot be revised.');
    }

    const { data, error } = validateQuoteFields(req.body);
    if (error) return fail(res, 400, error);

    const nextVersion = (quotation.version || 1) + 1;
    quotation.set({
      ...data,
      version: nextVersion,
      status: 'Pending Review',
    });
    quotation.negotiationHistory.push({
      version: nextVersion,
      quotedUnitPrice: data.quotedUnitPrice,
      minimumOrderQuantity: data.minimumOrderQuantity,
      proposedQuantity: data.proposedQuantity,
      validUntil: data.validUntil,
      status: 'Pending Review',
      note: clean(req.body?.note, 500) || `Revised to v${nextVersion}.`,
      byRole: 'supplier',
      at: new Date(),
    });

    await quotation.save();

    await notifyUser({
      recipient: quotation.buyer,
      type: 'enquiry_responded',
      title: `Revised Quotation (v${nextVersion})`,
      message: `${supplier.companyName} revised quotation to ${data.currency} ${data.quotedUnitPrice} for ${quotation.productName}.`,
      link: '/enquiries',
    });

    return res.json({
      success: true,
      message: `Quotation revised (v${nextVersion}).`,
      quotation,
    });
  })
);

router.patch(
  '/:id/respond',
  requireRole('buyer'),
  handle(async (req, res) => {
    if (!validId(req.params.id)) return fail(res, 404, 'Quotation not found.');
    const quotation = await Quotation.findOne({
      _id: req.params.id,
      buyer: req.user._id,
    });
    if (!quotation) return fail(res, 404, 'Quotation not found.');
    if (quotation.status !== 'Pending Review') {
      return fail(res, 409, 'Only quotations pending review can be accepted or rejected.');
    }

    const decision = clean(req.body?.decision, 20).toLowerCase();
    const note = clean(req.body?.note, 500);
    if (!['accepted', 'rejected'].includes(decision)) {
      return fail(res, 400, 'Decision must be accepted or rejected.');
    }

    if (
      decision === 'accepted' &&
      new Date(quotation.validUntil).getTime() < Date.now()
    ) {
      quotation.status = 'Expired';
      await quotation.save();
      return fail(res, 409, 'This quotation has expired. Ask the supplier for a revision.');
    }

    const nextStatus = decision === 'accepted' ? 'Accepted' : 'Rejected';
    quotation.status = nextStatus;
    quotation.negotiationHistory.push({
      version: quotation.version,
      quotedUnitPrice: quotation.quotedUnitPrice,
      minimumOrderQuantity: quotation.minimumOrderQuantity,
      proposedQuantity: quotation.proposedQuantity,
      validUntil: quotation.validUntil,
      status: nextStatus,
      note: note || `Quotation ${nextStatus.toLowerCase()} by buyer.`,
      byRole: 'buyer',
      at: new Date(),
    });

    await quotation.save();

    const ownerId = await getSupplierOwnerId(quotation.supplier);
    if (ownerId) {
      await notifyUser({
        recipient: ownerId,
        type: 'enquiry_status',
        title: `Quotation ${nextStatus} (v${quotation.version})`,
        message: `Buyer ${nextStatus.toLowerCase()} your quotation for ${quotation.productName}.`,
        link: '/enquiries',
      });
    }

    return res.json({
      success: true,
      message: `Quotation ${nextStatus.toLowerCase()}.`,
      quotation,
    });
  })
);

export default router;
