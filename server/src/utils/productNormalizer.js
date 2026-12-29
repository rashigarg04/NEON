import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { DEMO_PRODUCTS_DATA } from '../data/productsData.js';

export const NEW_ARRIVAL_WINDOW_DAYS = 14;

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

export function parsePagination(query = {}, defaultLimit = 4) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || defaultLimit, 1), 24);
  return { page, limit, skip: (page - 1) * limit };
}

export function paginate(items, { page, limit, skip }) {
  const total = items.length;
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  return {
    results: items.slice(skip, skip + limit),
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasMore: page < totalPages,
    },
  };
}

export function normalizeProduct(doc) {
  const createdAt = doc.createdAt ? new Date(doc.createdAt) : new Date();
  const ageDays = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
  const viewCount = Number(doc.viewCount) || 0;
  const enquiryCount = Number(doc.enquiryCount) || 0;
  const recentActivityCount = Number(doc.recentActivityCount) || 0;
  const moqNumber = Number(doc.minimumOrderQuantity) || 1;
  const moqUnit = doc.minimumOrderUnit || 'Units';
  const hasPrice =
    doc.indicativePrice !== null && doc.indicativePrice !== undefined;

  return {
    id: String(doc._id || doc.slug),
    slug: doc.slug,
    productName: doc.productName || doc.name || 'Unnamed Product',
    name: doc.productName || doc.name || 'Unnamed Product',
    modelNumber: doc.modelNumber || '',
    hsCode: doc.hsCode || '',
    description: doc.description || '',
    category: doc.category || 'Uncategorized',
    subcategory: doc.subcategory || '',
    images: Array.isArray(doc.images) ? doc.images : [],
    imageUrl:
      Array.isArray(doc.images) && doc.images.length > 0 ? doc.images[0] : null,
    technicalSpecifications: Array.isArray(doc.technicalSpecifications)
      ? doc.technicalSpecifications
      : [],
    countryOfOrigin: doc.countryOfOrigin || 'Not specified',
    supplierName: doc.supplierName || 'Not specified',
    supplierSlug: doc.supplierSlug || '',
    supplierId: doc.supplierId ? String(doc.supplierId) : null,
    minimumOrderQuantity: moqNumber,
    minimumOrderUnit: moqUnit,
    moq: `${moqNumber} ${moqUnit}`,
    indicativePrice: hasPrice ? Number(doc.indicativePrice) : null,
    formattedPrice: hasPrice
      ? `${doc.currency || 'USD'} ${Number(doc.indicativePrice).toLocaleString()} (indicative)`
      : null,
    currency: doc.currency || 'USD',
    packagingInformation: doc.packagingInformation || '',
    availabilityStatus: doc.availabilityStatus || 'on_request',
    tradeClassification: doc.tradeClassification || 'general',
    exportReady: Boolean(doc.exportReady),
    exportDocumentation: Array.isArray(doc.exportDocumentation)
      ? doc.exportDocumentation
      : [],
    exportDestinations: Array.isArray(doc.exportDestinations)
      ? doc.exportDestinations
      : [],
    importRequirements: Array.isArray(doc.importRequirements)
      ? doc.importRequirements
      : [],
    destinationMarkets: Array.isArray(doc.destinationMarkets)
      ? doc.destinationMarkets
      : [],
    certifications: Array.isArray(doc.certifications)
      ? doc.certifications
      : [],
    featured: Boolean(doc.featured),
    approvedForPublication: Boolean(doc.approvedForPublication ?? true),
    viewCount,
    enquiryCount,
    recentActivityCount,
    activityScore: viewCount + enquiryCount * 5,
    isNewArrival: ageDays <= NEW_ARRIVAL_WINDOW_DAYS,
    isDemoData: Boolean(doc.isDemoData),
    isReferenceRecord: Boolean(doc.isDemoData),
    keywords: Array.isArray(doc.keywords) ? doc.keywords : [],
    createdAt: createdAt.toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : createdAt.toISOString(),
  };
}

export async function loadPublishedProducts() {
  if (isDbConnected()) {
    const docs = await Product.find({ approvedForPublication: true }).lean();
    if (docs.length > 0) {
      return {
        items: docs.map(normalizeProduct),
        dataSource: 'mongodb',
      };
    }
  }

  return {
    items: DEMO_PRODUCTS_DATA.filter((p) => p.approvedForPublication).map(
      normalizeProduct
    ),
    dataSource: 'demo_data',
  };
}
