import mongoose from 'mongoose';
import Enquiry from '../models/Enquiry.js';
import Product from '../models/Product.js';
import { isDbConnected } from '../utils/productNormalizer.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_TYPES = new Set(['export', 'import', 'sourcing', 'general']);

export function validateEnquiryPayload(body = {}) {
  const buyerName = String(body.buyerName || '').trim();
  const buyerEmail = String(body.buyerEmail || '').trim();
  const enquiryType = String(body.enquiryType || 'sourcing')
    .trim()
    .toLowerCase();

  if (!buyerName) {
    return { valid: false, message: 'Buyer name is required.' };
  }
  if (!buyerEmail || !EMAIL_REGEX.test(buyerEmail)) {
    return { valid: false, message: 'A valid business email is required.' };
  }
  if (!ALLOWED_TYPES.has(enquiryType)) {
    return {
      valid: false,
      message: 'Enquiry type must be export, import, sourcing, or general.',
    };
  }

  const quantity =
    body.quantity !== undefined && body.quantity !== '' && body.quantity !== null
      ? Number(body.quantity)
      : null;

  if (quantity !== null && (Number.isNaN(quantity) || quantity < 1)) {
    return {
      valid: false,
      message: 'Quantity must be a positive number.',
    };
  }

  return {
    valid: true,
    data: {
      buyerName,
      buyerEmail,
      buyerCompany: String(body.buyerCompany || '').trim(),
      buyerPhone: String(body.buyerPhone || '').trim(),
      productId: mongoose.Types.ObjectId.isValid(body.productId)
        ? body.productId
        : null,
      productSlug: String(body.productSlug || '').trim(),
      productName: String(body.productName || '').trim(),
      supplierId: mongoose.Types.ObjectId.isValid(body.supplierId)
        ? body.supplierId
        : null,
      supplierName: String(body.supplierName || '').trim(),
      enquiryType,
      quantity,
      unit: String(body.unit || 'Units').trim() || 'Units',
      destinationMarket: String(body.destinationMarket || '').trim(),
      additionalRequirements: String(body.additionalRequirements || '').trim(),
    },
  };
}

export async function createEnquiry(payload) {
  if (!isDbConnected()) {
    const err = new Error(
      'MongoDB is not connected (MONGODB_URI not configured). Your enquiry was validated but cannot be saved to the database until MongoDB is connected.'
    );
    err.statusCode = 503;
    throw err;
  }

  const enquiry = await Enquiry.create(payload);

  // Increment real product enquiryCount when linked to a Product document
  if (payload.productId) {
    await Product.findByIdAndUpdate(payload.productId, {
      $inc: { enquiryCount: 1, recentActivityCount: 1 },
    });
  } else if (payload.productSlug) {
    await Product.findOneAndUpdate(
      { slug: payload.productSlug.toLowerCase() },
      { $inc: { enquiryCount: 1, recentActivityCount: 1 } }
    );
  }

  return enquiry;
}
