import Enquiry from '../models/Enquiry.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Supplier from '../models/Supplier.js';

const RANGE_DAYS = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
  all: null,
};

function getDateFilter(range) {
  const days = RANGE_DAYS[range] ?? 30;
  if (!days) return {};
  return { createdAt: { $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) } };
}

/**
 * Escapes CSV cells to prevent spreadsheet formula injection (=, +, -, @, tab, CR)
 * and safely quotes values containing commas, quotes, or newlines.
 */
export function escapeCsvCell(value) {
  let str = value == null ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    str = `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function toCsv(headers, rows) {
  const headerLine = headers.map((h) => escapeCsvCell(h.label)).join(',');
  const bodyLines = rows.map((row) =>
    headers.map((h) => escapeCsvCell(row[h.key])).join(',')
  );
  return [headerLine, ...bodyLines].join('\r\n');
}

export async function generateReport({ type, user, range = '30d' }) {
  const dateFilter = getDateFilter(range);
  const role = user.role;

  let supplierDoc = null;
  if (role === 'supplier') {
    supplierDoc = await Supplier.findOne({ owner: user._id }).lean();
  }

  if (type === 'enquiries') {
    let filter = { ...dateFilter };
    if (role === 'buyer') {
      filter.buyer = user._id;
    } else if (role === 'supplier') {
      if (!supplierDoc) return { headers: [], rows: [] };
      const products = await Product.find({ supplierId: supplierDoc._id })
        .select('_id')
        .lean();
      filter.$or = [
        { supplierId: supplierDoc._id },
        { productId: { $in: products.map((p) => p._id) } },
      ];
    }

    const docs = await Enquiry.find(filter)
      .select('productName supplierName enquiryType quantity unit destinationMarket status createdAt')
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();

    const headers = [
      { key: 'productName', label: 'Product' },
      { key: 'supplierName', label: 'Supplier' },
      { key: 'enquiryType', label: 'Type' },
      { key: 'quantity', label: 'Quantity' },
      { key: 'unit', label: 'Unit' },
      { key: 'destinationMarket', label: 'Destination' },
      { key: 'status', label: 'Status' },
      { key: 'createdAt', label: 'Submitted At' },
    ];

    const rows = docs.map((d) => ({
      productName: d.productName || 'General Enquiry',
      supplierName: d.supplierName || 'NEON Sourcing',
      enquiryType: d.enquiryType || 'sourcing',
      quantity: d.quantity ?? '',
      unit: d.unit || '',
      destinationMarket: d.destinationMarket || '',
      status: d.status,
      createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : '',
    }));

    return { headers, rows };
  }

  if (type === 'orders') {
    const filter = { ...dateFilter };
    if (role === 'buyer') filter.buyer = user._id;
    else if (role === 'supplier') {
      if (!supplierDoc) return { headers: [], rows: [] };
      filter.supplier = supplierDoc._id;
    }

    const docs = await Order.find(filter)
      .select('orderNumber productName supplierName requestedQuantity unit agreedUnitPrice currency destinationCountry status createdAt')
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();

    const headers = [
      { key: 'orderNumber', label: 'Order Number' },
      { key: 'productName', label: 'Product' },
      { key: 'supplierName', label: 'Supplier' },
      { key: 'requestedQuantity', label: 'Quantity' },
      { key: 'unit', label: 'Unit' },
      { key: 'agreedUnitPrice', label: 'Agreed Unit Price' },
      { key: 'currency', label: 'Currency' },
      { key: 'destinationCountry', label: 'Destination' },
      { key: 'status', label: 'Status' },
      { key: 'createdAt', label: 'Created At' },
    ];

    const rows = docs.map((d) => ({
      orderNumber: d.orderNumber,
      productName: d.productName,
      supplierName: d.supplierName,
      requestedQuantity: d.requestedQuantity,
      unit: d.unit,
      agreedUnitPrice: d.agreedUnitPrice ?? '',
      currency: d.currency || 'USD',
      destinationCountry: d.destinationCountry,
      status: d.status,
      createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : '',
    }));

    return { headers, rows };
  }

  if (type === 'products') {
    if (role === 'buyer') {
      const err = new Error('You do not have permission to export product reports.');
      err.statusCode = 403;
      throw err;
    }

    const filter = { ...dateFilter };
    if (role === 'supplier') {
      if (!supplierDoc) return { headers: [], rows: [] };
      filter.supplierId = supplierDoc._id;
    }

    const docs = await Product.find(filter)
      .select('productName category countryOfOrigin supplierName minimumOrderQuantity minimumOrderUnit indicativePrice currency viewCount enquiryCount approvedForPublication createdAt')
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();

    const headers = [
      { key: 'productName', label: 'Product Name' },
      { key: 'category', label: 'Category' },
      { key: 'countryOfOrigin', label: 'Origin' },
      { key: 'supplierName', label: 'Supplier' },
      { key: 'moq', label: 'MOQ' },
      { key: 'indicativePrice', label: 'Indicative Price' },
      { key: 'viewCount', label: 'Views' },
      { key: 'enquiryCount', label: 'Enquiries' },
      { key: 'published', label: 'Published' },
      { key: 'createdAt', label: 'Created At' },
    ];

    const rows = docs.map((d) => ({
      productName: d.productName,
      category: d.category,
      countryOfOrigin: d.countryOfOrigin,
      supplierName: d.supplierName,
      moq: `${d.minimumOrderQuantity} ${d.minimumOrderUnit || 'Units'}`,
      indicativePrice:
        d.indicativePrice != null
          ? `${d.currency || 'USD'} ${d.indicativePrice}`
          : 'Quote on Request',
      viewCount: d.viewCount || 0,
      enquiryCount: d.enquiryCount || 0,
      published: d.approvedForPublication ? 'Yes' : 'No',
      createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : '',
    }));

    return { headers, rows };
  }

  if (type === 'suppliers') {
    if (role !== 'admin') {
      const err = new Error('Only administrators can export supplier reports.');
      err.statusCode = 403;
      throw err;
    }

    const docs = await Supplier.find(dateFilter)
      .select('companyName countryOfOperation city verificationStatus isActive createdAt')
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();

    const headers = [
      { key: 'companyName', label: 'Company Name' },
      { key: 'countryOfOperation', label: 'Country' },
      { key: 'city', label: 'City' },
      { key: 'verificationStatus', label: 'Verification Status' },
      { key: 'isActive', label: 'Active' },
      { key: 'createdAt', label: 'Registered At' },
    ];

    const rows = docs.map((d) => ({
      companyName: d.companyName,
      countryOfOperation: d.countryOfOperation,
      city: d.city || '',
      verificationStatus: d.verificationStatus,
      isActive: d.isActive ? 'Yes' : 'No',
      createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : '',
    }));

    return { headers, rows };
  }

  const err = new Error('Invalid report type. Use enquiries, orders, products, or suppliers.');
  err.statusCode = 400;
  throw err;
}
