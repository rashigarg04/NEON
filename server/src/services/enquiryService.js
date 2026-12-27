
import mongoose from 'mongoose';
import Enquiry from '../models/Enquiry.js';
import Product from '../models/Product.js';
import Supplier from '../models/Supplier.js';
import { isDbConnected } from '../utils/productNormalizer.js';
import { getSupplierOwnerId, notifyUser } from './notificationService.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_TYPES = new Set(['export', 'import', 'sourcing', 'general']);
const LIMITS = {
  buyerName: 100,
  buyerEmail: 254,
  buyerCompany: 150,
  buyerPhone: 40,
  productName: 150,
  supplierName: 150,
  unit: 30,
  destinationMarket: 100,
  additionalRequirements: 3000,
};

const text = (value) => String(value || '').trim();
const objectId = (value) => (mongoose.Types.ObjectId.isValid(value) ? value : null);
const invalid = (message) => ({ valid: false, message });

export function validateEnquiryPayload(body = {}) {
  const buyerName = text(body.buyerName);
  const buyerEmail = text(body.buyerEmail);
  const enquiryType = text(body.enquiryType || 'sourcing').toLowerCase();
  const quantity = [undefined, null, ''].includes(body.quantity) ? null : Number(body.quantity);
  const tooLong = Object.keys(LIMITS).find((key) => String(body[key] || '').length > LIMITS[key]);

  if (!buyerName) return invalid('Buyer name is required.');
  if (!EMAIL_REGEX.test(buyerEmail)) return invalid('A valid business email is required.');
  if (!ALLOWED_TYPES.has(enquiryType)) return invalid('Enquiry type must be export, import, sourcing, or general.');
  if (quantity !== null && (!Number.isFinite(quantity) || quantity < 1)) return invalid('Quantity must be a positive number.');
  if (tooLong) return invalid(`${tooLong} must be ${LIMITS[tooLong]} characters or fewer.`);

  return {
    valid: true,
    data: {
      buyerName,
      buyerEmail,
      buyerCompany: text(body.buyerCompany),
      buyerPhone: text(body.buyerPhone),
      productId: objectId(body.productId),
      productSlug: text(body.productSlug),
      productName: text(body.productName),
      supplierId: objectId(body.supplierId),
      supplierName: text(body.supplierName),
      enquiryType,
      quantity,
      unit: text(body.unit) || 'Units',
      destinationMarket: text(body.destinationMarket),
      additionalRequirements: text(body.additionalRequirements),
    },
  };
}

export async function createEnquiry(payload) {
  if (!isDbConnected()) {
    const error = new Error('The database is not connected, so your enquiry could not be saved.');
    error.statusCode = 503;
    throw error;
  }

  // For a listed product, the database decides which supplier receives the enquiry.
  let product = null;
  if (payload.productId) product = await Product.findById(payload.productId).lean();
  else if (payload.productSlug) product = await Product.findOne({ slug: payload.productSlug.toLowerCase() }).lean();

  if (product) {
    const supplier = product.supplierId
      ? { _id: product.supplierId }
      : await Supplier.findOne({ slug: product.supplierSlug }).lean();
    payload = {
      ...payload,
      productId: product._id,
      productSlug: product.slug,
      productName: product.productName,
      supplierId: supplier?._id || null,
      supplierName: product.supplierName,
    };
  }

  // Prevent duplicate rapid submissions by the same buyer for the same product.
  if (payload.buyer) {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const duplicateFilter = {
      buyer: payload.buyer,
      enquiryType: payload.enquiryType,
      status: { $in: ['pending', 'submitted', 'under_review'] },
      createdAt: { $gte: fiveMinutesAgo },
    };
    if (payload.productId) {
      duplicateFilter.productId = payload.productId;
    } else if (payload.productName) {
      duplicateFilter.productName = payload.productName;
    }
    const existing = await Enquiry.findOne(duplicateFilter).lean();
    if (existing) {
      const error = new Error(
        'You already submitted an active enquiry for this product recently. Track it in My Enquiries.'
      );
      error.statusCode = 409;
      throw error;
    }
  }

  const enquiry = await Enquiry.create(payload);

  if (product) {
    await Product.updateOne({ _id: product._id }, { $inc: { enquiryCount: 1, recentActivityCount: 1 } });
  }

  if (enquiry.supplierId) {
    const ownerId = await getSupplierOwnerId(enquiry.supplierId);
    if (ownerId) {
      await notifyUser({
        recipient: ownerId,
        type: 'enquiry_created',
        title: 'New Buyer Enquiry Received',
        message: `${enquiry.buyerName} requested a quote for ${enquiry.productName || 'your product'}.`,
        link: '/enquiries',
      });
    }
  }

  return enquiry;
}