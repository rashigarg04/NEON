import mongoose from 'mongoose';
import Supplier from '../models/Supplier.js';
import { publicStatus } from '../utils/publicStatus.js';
import { DEMO_SUPPLIERS_DATA } from '../data/suppliersData.js';
import {
  isDbConnected,
  loadPublishedProducts,
} from '../utils/productNormalizer.js';

function normalizeSupplier(doc) {
  return {
    id: String(doc._id || doc.slug),
    slug: doc.slug,
    companyName: doc.companyName,
    profileDescription: doc.profileDescription,
    countryOfOperation: doc.countryOfOperation,
    city: doc.city || '',
    manufacturingCapabilities: Array.isArray(doc.manufacturingCapabilities)
      ? doc.manufacturingCapabilities
      : [],
    productPortfolio: Array.isArray(doc.productPortfolio)
      ? doc.productPortfolio
      : [],
    exportMarkets: Array.isArray(doc.exportMarkets) ? doc.exportMarkets : [],
    // Verification status comes strictly from database/record field
    verificationStatus: publicStatus(doc),
    verificationStatus: doc.verificationStatus || 'unverified',
    verificationEvidence: doc.verificationEvidence || '',
    logoUrl: doc.logoUrl || '',
imageUrls: Array.isArray(doc.imageUrls) ? doc.imageUrls : [],
businessType: doc.businessType || '',
yearEstablished: doc.yearEstablished || null,
    isDemoData: Boolean(doc.isDemoData),
  };
}

export async function listSuppliers(query = {}) {
  const country = String(query.country || '').trim().toLowerCase();
  const status = String(query.verificationStatus || '').trim().toLowerCase();

  let suppliers = [];
  let dataSource = 'demo_data';

  if (isDbConnected()) {
    const docs = await Supplier.find({ isActive: true })
      .sort({ companyName: 1 })
      .lean();
    if (docs.length > 0) {
      suppliers = docs.map(normalizeSupplier);
      dataSource = 'mongodb';
    }
  }

  if (suppliers.length === 0) {
    suppliers = DEMO_SUPPLIERS_DATA.filter((s) => s.isActive).map(
      normalizeSupplier
    );
  }

  if (country) {
    suppliers = suppliers.filter((s) =>
      s.countryOfOperation.toLowerCase().includes(country)
    );
  }

  if (status) {
    suppliers = suppliers.filter(
      (s) => s.verificationStatus.toLowerCase() === status
    );
  }

  return {
    suppliers,
    total: suppliers.length,
    dataSource,
    notice:
      dataSource === 'demo_data'
        ? 'Displaying demonstration supplier profiles. Verification status is read directly from record fields; no sample supplier is falsely labelled as verified.'
        : null,
  };
}

export async function getSupplierById(idOrSlug) {
  const key = String(idOrSlug || '').trim();
  if (!key) return null;

  if (isDbConnected()) {
    let doc = null;
    if (mongoose.Types.ObjectId.isValid(key)) {
      doc = await Supplier.findOne({ _id: key, isActive: true }).lean();
    }
    if (!doc) {
      doc = await Supplier.findOne({
        slug: key.toLowerCase(),
        isActive: true,
      }).lean();
    }
    if (doc) {
      return { supplier: normalizeSupplier(doc), dataSource: 'mongodb' };
    }
  }

  const found = DEMO_SUPPLIERS_DATA.find(
    (s) => s.slug === key.toLowerCase() && s.isActive
  );
  return found
    ? { supplier: normalizeSupplier(found), dataSource: 'demo_data' }
    : null;
}

export async function getSupplierProducts(idOrSlug) {
  const supplierRes = await getSupplierById(idOrSlug);
  if (!supplierRes) return null;

  const { supplier, dataSource } = supplierRes;
  const { items } = await loadPublishedProducts();

  const products = items.filter(
    (p) =>
      p.supplierSlug === supplier.slug ||
      (p.supplierId && p.supplierId === supplier.id) ||
      p.supplierName.toLowerCase() === supplier.companyName.toLowerCase()
  );

  return {
    supplier,
    products,
    total: products.length,
    dataSource,
  };
}
